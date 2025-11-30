const jwt = require("jsonwebtoken");
const { JWT_PASSWORD } = require("../common/constants.js");

const userAuth = async (req, res, next) => {
  try {
    const redis = req.app.locals.redis
    const { session_token } = req.cookies;
    if (!session_token) {
      return res.status(401).send("You are not logged in. Please login!")
    }

    const decodedObj = await jwt.verify(session_token, JWT_PASSWORD);

    const { id } = decodedObj;
    const userString = await redis.get(id);
    if (!userString) {
      throw new Error("User not exist");
    }

    const user = JSON.parse(userString);

    console.log(user);
    req.user = {
      id,
      email: user?.email,
      name: user?.name,
    };
    next();
  } catch (err) {
    res.status(400).send("Error: " + err.message);
  }
};

module.exports = {
  userAuth,
};
