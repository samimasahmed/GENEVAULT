const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const authService = require("../services/authService");

// Cookie config — HttpOnly, Secure in production, SameSite for CSRF
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: "/",
};

// POST api/auth/register
router.post("/register", async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    const existing = await authService.findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ msg: "User already exists" });
    }

    const user = await authService.createUser({ name, email, password });
    const token = await authService.generateToken(user.id);

    // Set token in HttpOnly cookie — NOT in JSON body
    res.cookie("token", token, COOKIE_OPTIONS);

    res.json({
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

// POST api/auth/login
router.post("/login", async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await authService.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const isMatch = await authService.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const token = await authService.generateToken(user.id);

    // Set token in HttpOnly cookie — NOT in JSON body
    res.cookie("token", token, COOKIE_OPTIONS);

    res.json({
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

// POST api/auth/logout
router.post("/logout", (req, res) => {
  res.clearCookie("token", { path: "/" });
  res.json({ msg: "Logged out" });
});

// GET api/auth/me
router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await authService.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
