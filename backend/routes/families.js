const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const familyService = require("../services/familyService");

// GET api/families
router.get("/", auth, async (req, res, next) => {
  try {
    const families = await familyService.getByUserId(req.user.id);
    res.json(families);
  } catch (err) {
    next(err);
  }
});

// GET api/families/:id
router.get("/:id", auth, async (req, res, next) => {
  try {
    const family = await familyService.getById(req.params.id, req.user.id);
    res.json(family);
  } catch (err) {
    next(err);
  }
});

// POST api/families
router.post("/", auth, async (req, res, next) => {
  const { name, members } = req.body;

  if (!name) {
    return res.status(400).json({ msg: "Please include a family name" });
  }

  try {
    const family = await familyService.create(req.user.id, { name, members });
    res.json(family);
  } catch (err) {
    next(err);
  }
});

// PUT api/families/:id
router.put("/:id", auth, async (req, res, next) => {
  const { name, members, relationships } = req.body;

  try {
    const updated = await familyService.update(req.params.id, req.user.id, {
      name,
      members,
      relationships,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE api/families/:id
router.delete("/:id", auth, async (req, res, next) => {
  try {
    await familyService.remove(req.params.id, req.user.id);
    res.json({ msg: "Family removed" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
