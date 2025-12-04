const express = require("express");
const jwt = require("jsonwebtoken");
const Case = require("../models/Case");

const router = express.Router();

// -----------------------------
// ADMIN LOGIN
// -----------------------------
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (
    email === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.json({ token, message: "Admin login successful" });
  }

  res.status(401).json({ message: "Invalid admin credentials" });
});

// Middleware to check admin token
const adminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Only admin can access this" });
    }
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// -----------------------------
// GET ALL CASES
// -----------------------------
router.get("/cases", adminAuth, async (req, res) => {
  try {
    const cases = await Case.find().populate("user", "name email");
    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: "Error fetching cases" });
  }
});

// -----------------------------
// VERIFY CASE
// -----------------------------
router.put("/cases/:id/verify", adminAuth, async (req, res) => {
  try {
    const updated = await Case.findByIdAndUpdate(
      req.params.id,
      { status: "Verified" },
      { new: true }
    );

    res.json({ message: "Case verified", case: updated });
  } catch (err) {
    res.status(500).json({ message: "Error verifying case" });
  }
});

// -----------------------------
// MARK CASE AS SOLVED
// -----------------------------
router.put("/cases/:id/solve", adminAuth, async (req, res) => {
  try {
    const updated = await Case.findByIdAndUpdate(
      req.params.id,
      { status: "Solved" },
      { new: true }
    );

    res.json({ message: "Case marked as solved", case: updated });
  } catch (err) {
    res.status(500).json({ message: "Error updating case status" });
  }
});

module.exports = router;
