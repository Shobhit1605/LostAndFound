const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // For password hashing [cite: 17]
const jwt = require('jsonwebtoken'); // For authentication [cite: 17]
require('dotenv').config();

const { User, Item } = require('./model'); // Importing your schemas

const app = express();
app.use(express.json());
app.use(cors());

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ DB Connection Error:", err));

// --- Auth Middleware (To protect routes) ---
const auth = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: "No token, authorization denied" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(400).json({ message: "Token is not valid" });
    }
};

// --- Auth APIs ---
// Register 
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10); // Hashing password [cite: 17]
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();
        res.json({ message: "User registered successfully" });
    } catch (err) {
        res.status(400).json({ message: "Error or Duplicate Email" });
    }
});

// Login 
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && await bcrypt.compare(password, user.password)) {
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { name: user.name, email: user.email } });
    } else {
        res.status(400).json({ message: "Invalid Credentials" });
    }
});

// --- Item APIs ---
// Add Item 
app.post('/api/items', auth, async (req, res) => {
    const newItem = new Item(req.body);
    await newItem.save();
    res.json(newItem);
});

// View All Items 
app.get('/api/items', async (req, res) => {
    const items = await Item.find();
    res.json(items);
});

// Search Items [cite: 17]
app.get('/api/items/search', async (req, res) => {
    const name = req.query.name;
    const items = await Item.find({ itemName: new RegExp(name, 'i') });
    res.json(items);
});

// Update & Delete [cite: 17]
app.put('/api/items/:id', auth, async (req, res) => {
    const updated = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
});

app.delete('/api/items/:id', auth, async (req, res) => {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));