const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/database");
const http = require("http");
const { connectRedis } = require("./utils/redis");

require("dotenv").config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

const authRouter = require("./routes/auth.route");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
const initailizeSocket = require("./utils/socket");

// Logging middleware
app.use((req, res, next) => {
  console.log("➡️ Incoming Request:");
  console.log(`${req.method} ${req.url}`);
  console.log("Headers:", req.headers);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log("Body:", req.body);
  }

  // Capture response body
  const originalSend = res.send;
  res.send = function (body) {
    console.log("⬅️ Response:", body);
    originalSend.call(this, body);
  };

  next();
});


app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);

const server = http.createServer(app);
initailizeSocket(server);

(async () => {
  try {
    await connectDB();
    console.log("Database Connected Successfully!");

    const client = await connectRedis();
    app.locals.redis = client;
    console.log("Redis ready!");

    server.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}...`);
    });
  } catch (err) {
    console.log("Startup error:", err);
  }
})();
