const express = require("express");
const router = express.Router();
const Family = require("../models/Family");
const auth = require("../middleware/auth");

// @route   GET api/families
// @desc    Get all families for user
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const families = await Family.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(families);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// @route   GET api/families/:id
// @desc    Get family by ID
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const family = await Family.findById(req.params.id);

    if (!family) {
      return res.status(404).json({ msg: "Family not found" });
    }

    // Check if user owns this family
    if (family.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    res.json(family);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Family not found" });
    }
    res.status(500).send("Server error");
  }
});

// @route   POST api/families
// @desc    Create a family
// @access  Private
router.post("/", auth, async (req, res) => {
  const { name } = req.body;

  try {
    const newFamily = new Family({
      name,
      userId: req.user.id,
      members: [],
      relationships: [],
    });

    const family = await newFamily.save();
    res.json(family);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// @route   PUT api/families/:id
// @desc    Update entire family (members + relationships)
// @access  Private
router.put("/:id", auth, async (req, res) => {
  const { name, members, relationships } = req.body;

  try {
    let family = await Family.findById(req.params.id);

    if (!family) {
      return res.status(404).json({ msg: "Family not found" });
    }

    // Check if user owns this family
    if (family.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // Update fields
    if (name) family.name = name;
    if (members) family.members = members;
    if (relationships) family.relationships = relationships;
    family.updatedAt = Date.now();

    await family.save();
    res.json(family);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// @route   DELETE api/families/:id
// @desc    Delete a family
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    const family = await Family.findById(req.params.id);

    if (!family) {
      return res.status(404).json({ msg: "Family not found" });
    }

    // Check if user owns this family
    if (family.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    await Family.findByIdAndDelete(req.params.id);
    res.json({ msg: "Family removed" });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Family not found" });
    }
    res.status(500).send("Server error");
  }
});

module.exports = router;
