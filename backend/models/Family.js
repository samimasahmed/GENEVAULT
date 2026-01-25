const mongoose = require("mongoose");

const relationshipSchema = new mongoose.Schema({
  from: {
    type: String,
    required: true,
  },
  to: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["parent", "spouse"],
    required: true,
  },
});

const familySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  members: [
    {
      id: String,
      name: String,
      gender: String,
      dob: Date,
      bloodType: String,
      height: Number,
      weight: Number,
      photo: String,
      healthConditions: [String],
      medications: [String],
      allergies: [String],
      medicalHistory: String,
    },
  ],
  relationships: [relationshipSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Family", familySchema);
