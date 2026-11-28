const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const auth = require('../middleware/auth');

const router = express.Router();

// PATCH /api/volunteers/availability
router.patch('/volunteers/availability', auth, async (req, res) => {
  const { available } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { available: Boolean(available) },
    { new: true }
  ).select('-passwordHash');
  res.json(user);
});

// GET /api/sessions/my-sessions
router.get('/sessions/my-sessions', auth, async (req, res) => {
  const sessions = await Session.find({
    $or: [{ studentId: req.user.id }, { volunteerId: req.user.id }],
  }).sort({ createdAt: -1 });
  res.json(sessions);
});

// PATCH /api/sessions/:id/end
router.patch('/sessions/:id/end', auth, async (req, res) => {
  const session = await Session.findByIdAndUpdate(
    req.params.id,
    { status: 'ended', endedAt: new Date() },
    { new: true }
  );
  res.json(session);
});

module.exports = router;