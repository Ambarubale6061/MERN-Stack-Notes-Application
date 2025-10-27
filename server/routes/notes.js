const express = require('express');
const router = express.Router();
const Note = require('../models/Note');

// Get all notes for user
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id }).sort({ updatedAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create note
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const note = new Note({ user: req.user.id, title, content });
    await note.save();
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update note (only owner)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const note = await Note.findOneAndUpdate({ _id: id, user: req.user.id }, { title, content }, { new: true });
    if (!note) return res.status(404).json({ error: 'Not found or not allowed' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete note (only owner)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const note = await Note.findOneAndDelete({ _id: id, user: req.user.id });
    if (!note) return res.status(404).json({ error: 'Not found or not allowed' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
