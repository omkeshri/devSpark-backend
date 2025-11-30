const bcrypt = require("bcrypt");
const User = require("../models/user.js");
const AppError = require("../utils/error");
const { validateSignUpData } = require("../utils/validation");
const { default: axios } = require("axios");
const createSession = require("../utils/token.js");
const { createUser } = require("../services/user.service.js");
const { GOOGLE_AUTH_URL, GOOGLE_AUTH_USER_INFO_URL, GITHUB_AUTH_URL, GOOGLE_AUTH_CLIENT_ID, GOOGLE_AUTH_CLIENT_SECRET, GOOGLE_AUTH_REDIRECT_URI, GITHUB_AUTH_CLIENT_ID, GITHUB_AUTH_CLIENT_SECRET, GITHUB_AUTH_REDIRECT_URI, GITHUB_AUTH_USER_INFO_URL } = require("../common/constants.js");
const { getId } = require("../utils/constants.js");


exports.signIn = async (req, res) => {
    try {
        validateSignUpData(req);

        const { firstName, lastName, emailId, password } = req.body;

        const existingUser = await User.findOne({ emailId: emailId });
        if (existingUser) {
            throw new AppError(409, "Invalid credentials or user already exist.")
        }

        const savedUser = await createUser({
            loginType: "spark",
            firstName,
            lastName,
            emailId,
            password,
        })

        const userId = getId(savedUser);
        const name = savedUser?.firstName + ' ' + savedUser?.lastName;
        const token = await createSession(userId, emailId, name, "");

        const response = {
            name: savedUser?.firstName + ' ' + savedUser?.lastName,
            emailId: savedUser?.emaildId,
        }

        res.cookie("session_token", token, {
            expires: new Date(Date.now() + 8 * 3600000),
        });

        res.json({ message: "User Added successfully!", data: response });
    } catch (err) {
        const status = err.status || 500;
        const message = err.message || "Couldn't create user. Please try again.";
        res.status(status).json({ status: status, message: message });
    }
}

exports.logIn = async (req, res) => {
    try {
        const { emailId, password } = req.body;

        const user = await User.findOne({ emailId: emailId });
        if (!user) {
            throw new Error("Invalid credentials");
        }
        const isPasswordValid = await user.validatePassword(password);

        if (isPasswordValid) {
            const id = getId(user);
            const name = user?.firstName + ' ' + user?.lastName;
            const token = await createSession(id, emailId, name, "");

            const response = {
                name: user?.firstName + ' ' + user?.lastName,
                emailId: user?.emailId,
            }

            res.cookie("session_token", token, {
                expires: new Date(Date.now() + 8 * 3600000),
            });
            res.json({ message: "Login successfull!", data: response });
        } else {
            throw new Error("Invalid credentials");
        }
    } catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }
}

exports.googleLogin = async (req, res) => {
    try {
        const response = await axios.post(
            GOOGLE_AUTH_URL,
            new URLSearchParams({
                grant_type: "authorization_code",
                code: req.body.code,
                client_id: GOOGLE_AUTH_CLIENT_ID,
                client_secret: GOOGLE_AUTH_CLIENT_SECRET,
                redirect_uri: GOOGLE_AUTH_REDIRECT_URI,
            }),
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            }
        );

        const { access_token, refresh_token, expires_in } = response.data;
        const profileRes = await axios.get(
            GOOGLE_AUTH_USER_INFO_URL,
            {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                },
            }
        );

        const { email, given_name, family_name } = profileRes?.data;

        const existingUser = await User.findOne({ emailId: email });
        let userId = getId(existingUser);
        let name = existingUser?.firstName + ' ' + existingUser?.lastName;

        if (!existingUser) {
            const savedUser = createUser({
                loginType: "google",
                firstName: given_name,
                lastName: family_name,
                emailId: email
            })

            userId = getId(savedUser);
            name = savedUser?.firstName + ' ' + savedUser?.lastName;
        }

        const sessionToken = await createSession(userId, email, name, "");

        res.status(200).json({
            sessionToken: sessionToken,
            expiresIn: expires_in,
        });
    } catch (err) {
        res.json({
            error: err.message,
        });
    }
}

exports.githubLogin = async (req, res) => {
    try {
        const response = await axios.post(
            GITHUB_AUTH_URL,
            new URLSearchParams({
                code: req.body.code,
                client_id: GITHUB_AUTH_CLIENT_ID,
                client_secret: GITHUB_AUTH_CLIENT_SECRET,
                redirect_uri: GITHUB_AUTH_REDIRECT_URI,
            }),
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Accept: "application/json",
                },
            }
        );

        const { access_token } = response.data;

        const profileRes = await axios.get(
            GITHUB_AUTH_USER_INFO_URL,
            {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                    Accept: "application/vnd.github+json"
                }
            }
        );

        const emailsRes = await axios.get(
            "https://api.github.com/user/emails",
            {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                    Accept: "application/vnd.github+json"
                }
            }
        );


        const { name } = profileRes?.data;
        const email = (emailsRes?.data?.find((email) => email.primary))?.email
        // console.log(profileRes.data)

        const existingUser = await User.findOne({ emailId: email });
        let userId = getId(existingUser);

        if (!existingUser) {
            const savedUser = createUser({
                loginType: "google",
                firstName: name?.split(' ')[0],
                lastName: name?.split(' ')[1],
                emailId: email
            })

            userId = getId(savedUser);
        }

        const sessionToken = await createSession(userId, email, name, "");

        res.status(200).json({
            sessionToken: sessionToken,
            expiresIn: 60 * 60 * 24,
        });
    } catch (err) {
        res.json({
            error: err.message,
        });
    }
}

exports.logOut = async (req, res) => {
    try {
        const { id } = req.user;
        const redis = req.app.locals.redis

        await redis.del(id);

        res.cookie("session_token", null, {
            expires: new Date(Date.now()),
        });

        res.status(200).json({
            message: "Log Out Successfull"
        });
    } catch {
        res.cookie("session_token", null, {
            expires: new Date(Date.now()),
        });

        res.json({
            error: err.message,
        });
    }
}

exports.verifySession = async (req, res) => {
    try {
        res.status(200).json({
            name: req?.user?.name,
            email: req?.user?.email,
            message: "User Verified"
        });
    } catch (error) {

    }
}