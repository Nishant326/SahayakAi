const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const auth = require('../middleware/auth');
const Booking = require('../models/Booking');
const router = express.Router();
const Feedback = require('../models/Feedback');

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
  await Booking.findOneAndUpdate(
    { sessionId: req.params.id },
    { status: 'completed' }
  );
  res.json(session);
});
const cleanupAndExit = async (notifyPeer = true) => {
    if (notifyPeer) {
      socket.emit('call:end', { sessionId });
      await api.patch(`/sessions/${sessionId}/end`).catch(() => {});
    }
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();

    if (user.role === 'student') {
      setShowFeedback(true);
    } else {
      navigate('/volunteer');
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await api.post('/feedback', { sessionId, rating: stars, comment });
    } finally {
      setSubmittingFeedback(false);
      navigate('/student');
    }
  };


module.exports = router;