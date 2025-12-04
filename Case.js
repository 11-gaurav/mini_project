const mongoose = require("mongoose");

const caseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    age: Number,
    gender: String,
    description: String,
    location: String,
    image: String, // path to uploaded file
    status: {
      type: String,
      default: "Pending Verification",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Case", caseSchema);
