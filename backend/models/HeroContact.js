const mongoose = require('mongoose');

const HeroContactSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    message: { type: String, trim: true },
    resume: {
        filename: String,
        originalname: String,
        mimetype: String,
        size: Number,
        path: String
    },
    createdAt: { type: Date, default: Date.now }
});

// 👇 This will save to "hero_contacts" collection
module.exports = mongoose.model('HeroContact', HeroContactSchema);
