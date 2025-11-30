const jwt = require("jsonwebtoken");
const { JWT_PASSWORD } = require("../common/constants");
const { getRedis } = require("./redis");

const createSession = async (id, email, name, refreshToken) => {
    const redis = getRedis();

    const token = await jwt.sign({ id }, JWT_PASSWORD, {
        expiresIn: "1d",
    });

    await redis.set(id, JSON.stringify({
        email,
        name,
        refreshToken
    }), {
        EX: 60 * 60 * 24,
    });

    return token;
};

module.exports = createSession;
