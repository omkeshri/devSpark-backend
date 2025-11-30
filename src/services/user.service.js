const bcrypt = require("bcrypt");
const User = require("../models/user");
const AppError = require("../utils/error");

exports.createUser = async ({ loginType, firstName, lastName, emailId, password }) => {
    try {
        let passwordHash = "";
        if (password) {
            passwordHash = await bcrypt.hash(password, 10);
        }

        const user = new User({
            loginType,
            firstName,
            lastName,
            emailId,
            password: passwordHash,
        });

        const savedUser = await user.save();
        if (!savedUser) {
            throw new AppError(500, "Failed to create user");
        }

        return savedUser;
    } catch (err) {
        throw err;
    }
};
