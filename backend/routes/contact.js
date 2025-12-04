const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Contact = require('../models/Contact');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Multer disk storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    // unique filename: timestamp-originalname
    const unique = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, unique);
  }
});

// File filter: allow pdf, doc, docx
function fileFilter(req, file, cb) {
  const allowed = /pdf|msword|vnd.openxmlformats-officedocument.wordprocessingml.document/;
  if (allowed.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX are allowed.'));
  }
}

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880') }, // 5MB default
  fileFilter
});

// POST /api/contact
router.post('/', upload.single('resume'), async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body;

    // Basic server-side validation
    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Name, email and message are required.' });
    }

    const contactData = { name, email, phone, service, message };

    if (req.file) {
      contactData.resume = {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      };
    }

    const contact = new Contact(contactData);
    await contact.save();

    return res.json({ ok: true, message: 'Message sent successfully.' });
  } catch (err) {
    console.error(err);
    // multer file error handling
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ ok: false, error: err.message });
    }
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

module.exports = router;
