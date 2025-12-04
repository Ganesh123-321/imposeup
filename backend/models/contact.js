const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  service: { type: String, trim: true },
  message: { type: String, trim: true },
  resume: {
    filename: String,      // stored filename on server
    originalname: String,  // original file name
    mimetype: String,
    size: Number,
    path: String           // path to file
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contact', ContactSchema);
