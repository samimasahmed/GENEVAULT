const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const familyRoutes = require("./routes/families");
const fileRoutes = require("./routes/files");
const memberRoutes = require("./routes/members");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Security headers
app.use(helmet());

// CORS — restrict in production, allow credentials for cookies
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
  : ["http://localhost:3000"];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Rate limiting — 100 requests per 15 min per IP
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { msg: "Too many requests, please try again later" },
  })
);

// Parse cookies and JSON
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({ status: "GeneVault Backend Running" });
});

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/families", familyRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/members", memberRoutes);

// Centralized error handler (must be LAST)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`GeneVault Backend on port ${PORT}`);
});
