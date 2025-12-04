const express = require("express");
const multer = require("multer");
const auth = require("../middleware/authMiddleware");
const Case = require("../models/Case");

const router = express.Router();

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// POST /api/cases  (protected)
router.post("/", auth, upload.single("image"), async (req, res) => {
  try {
    const { age, gender, description, location } = req.body;

    const newCase = await Case.create({
      user: req.user.id,
      age,
      gender,
      description,
      location,
      image: req.file ? req.file.filename : null,
    });

    res.status(201).json({ message: "Case reported", case: newCase });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/cases/my  (protected)
router.get("/my", auth, async (req, res) => {
  try {
    const cases = await Case.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
