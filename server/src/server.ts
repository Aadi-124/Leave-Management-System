
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDatabase } from "./config/db";

import api from "./routes/api";

const app = express();

// Hosts like Render put a proxy in front of the app; this lets rate limiting see the real client IP
app.set("trust proxy", 1);

// Middleware
app.use(helmet());
app.use(cors({
  origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, "")),
}));

// Slow down password guessing on login/register
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 50,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts, please try again later" },
  })
);

app.use(express.json());

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ message: "Server is running" });
});

// API Routes
app.use("/api", api);

// Connect MongoDB and Start Server
const PORT = process.env.PORT || 5000;

function checkSecrets() {
  const secret = process.env.JWT_ACCESS_SECRET || "";
  const isWeak = secret.length < 32 || secret.startsWith("replace-with");

  if (isWeak && process.env.NODE_ENV === "production") {
    console.error("JWT_ACCESS_SECRET must be a random string of at least 32 characters in production");
    process.exit(1);
  }
}

async function startServer() {
  checkSecrets();

  try {
    await connectDatabase(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/leave_management"
    );

    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1); // let the host show the failure and restart instead of running without a database
  }
}

startServer();

export default app;
