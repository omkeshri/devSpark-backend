const express = require("express");
const { signIn, logIn, googleLogin, githubLogin, logOut, verifySession } = require("../controllers/auth.controller.js");
const { userAuth } = require("../middlewares/auth.js");

const authRouter = express.Router();

authRouter.post("/signup", signIn);

authRouter.post("/login", logIn);

authRouter.post("/login/google", googleLogin);

authRouter.post("/login/github", githubLogin);

authRouter.get("/verify", userAuth, verifySession);

authRouter.get("/logout", userAuth, logOut);

module.exports = authRouter;
