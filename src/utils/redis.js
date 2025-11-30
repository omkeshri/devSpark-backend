const { createClient } = require("redis");

let client;

async function connectRedis() {
    if (!client) {
        client = createClient({
            url: process.env.REDIS_URL || "redis://localhost:6379",
        });

        client.on("error", (err) => console.error("Redis Error:", err));

        await client.connect();
        console.log("Redis Connected Successfully!");
    }

    return client;
}

// Returns the same client without re-initializing
function getRedis() {
    return client;
}

// Optional helper to clear Redis
async function clearRedis() {
    if (!client?.isOpen) await initRedis();
    await client.flushAll();
    console.log("Redis cache cleared!");
}

module.exports = { connectRedis, getRedis, clearRedis };
