const express = require('express');
const multer = require('multer');
const path = require('path');
const HeroContact = require('../models/HeroContact');

const router = express.Router();

const uploadsDir = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        const safeName = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
        cb(null, safeName);
    }
});

function fileFilter(req, file, cb) {
    const allowed = /pdf|msword|document|jpeg|jpg|png/;
    if (allowed.test(file.mimetype)) cb(null, true);
    else cb(new Error('Invalid file type'));
}

const upload = multer({
    storage,
    limits: { fileSize: 5242880 },
    fileFilter
});

// POST /api/hero-contact
router.post('/', upload.single('resume'), async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ ok: false, error: "Required fields missing" });
        }

        const newHeroContact = new HeroContact({
            name,
            email,
            phone,
            message,
            resume: req.file ? {
                filename: req.file.filename,
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
                path: req.file.path
            } : null
        });

        await newHeroContact.save();
        res.json({ ok: true, message: "Saved Successfully" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ ok: false, error: "Server error" });
    }
});

module.exports = router;
