const express = require("express");
const router = express.Router();
const multer = require("multer");
const auth = require("../middleware/auth");
const fileService = require("../services/fileService");

// Multer config — memory storage, stream to Supabase
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    const allowedMime = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];
    if (allowedMime.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }
  },
});

// POST /api/files/upload
router.post("/upload", auth, upload.array("files", 5), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ msg: "No files provided" });
    }

    const { familyId, memberId, category } = req.body;
    const uploaded = await fileService.uploadFiles(req.user.id, req.files, {
      familyId,
      memberId,
      category,
    });

    if (uploaded.length === 0) {
      return res.status(500).json({ msg: "All file uploads failed" });
    }

    res.json({
      msg: `${uploaded.length} file(s) uploaded successfully`,
      files: uploaded,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/files
router.get("/", auth, async (req, res, next) => {
  try {
    const files = await fileService.listFiles(req.user.id, {
      memberId: req.query.memberId,
      familyId: req.query.familyId,
      category: req.query.category,
    });
    res.json(files);
  } catch (err) {
    next(err);
  }
});

// GET /api/files/:id/download
router.get("/:id/download", auth, async (req, res, next) => {
  try {
    const result = await fileService.getSignedUrl(req.params.id, req.user.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/files/:id
router.delete("/:id", auth, async (req, res, next) => {
  try {
    await fileService.deleteFile(req.params.id, req.user.id);
    res.json({ msg: "File deleted successfully" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
