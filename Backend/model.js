const mongoose = require('mongoose');

// Schema for Student/User registration [cite: 16]
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true }, // Must be unique [cite: 16]
    password: { type: String, required: true } // Will be hashed [cite: 16]
});

// Schema for Lost and Found items [cite: 16]
const itemSchema = new mongoose.Schema({
    itemName: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, enum: ['Lost', 'Found'], required: true }, // [cite: 16]
    location: { type: String, required: true },
    date: { type: Date, default: Date.now },
    contactInfo: { type: String, required: true }
});

const User = mongoose.model('User', userSchema);
const Item = mongoose.model('Item', itemSchema);

module.exports = { User, Item };