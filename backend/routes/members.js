const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const memberService = require("../services/memberService");
const familyService = require("../services/familyService");

// POST /api/members/:familyId — Add a member to a family
router.post("/:familyId", auth, async (req, res, next) => {
  try {
    // Verify ownership
    await familyService.getById(req.params.familyId, req.user.id);

    const member = await memberService.addMember(req.params.familyId, req.body);
    res.json(member);
  } catch (err) {
    next(err);
  }
});

// PUT /api/members/:familyId/:memberId — Update a member
router.put("/:familyId/:memberId", auth, async (req, res, next) => {
  try {
    await familyService.getById(req.params.familyId, req.user.id);

    const updated = await memberService.updateMember(
      req.params.memberId,
      req.params.familyId,
      req.body
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/members/:familyId/:memberId — Delete a member
router.delete("/:familyId/:memberId", auth, async (req, res, next) => {
  try {
    await familyService.getById(req.params.familyId, req.user.id);

    await memberService.deleteMember(req.params.memberId, req.params.familyId);
    res.json({ msg: "Member removed" });
  } catch (err) {
    next(err);
  }
});

// POST /api/members/:familyId/relationships — Add a relationship
router.post("/:familyId/relationships", auth, async (req, res, next) => {
  try {
    await familyService.getById(req.params.familyId, req.user.id);

    const rel = await memberService.addRelationship(req.params.familyId, req.body);
    res.json(rel);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/members/:familyId/relationships/:relId — Remove a relationship
router.delete("/:familyId/relationships/:relId", auth, async (req, res, next) => {
  try {
    await familyService.getById(req.params.familyId, req.user.id);

    await memberService.removeRelationship(req.params.relId, req.params.familyId);
    res.json({ msg: "Relationship removed" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
