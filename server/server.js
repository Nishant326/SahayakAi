require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const sessionRoutes = require('./routes/sessions');
const bookingRoutes = require('./routes/bookings');
const formRoutes = require('./routes/forms');
const Session = require('./models/Session');
const User = require('./models/User');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', sessionRoutes);
app.use('/api', bookingRoutes);
app.use('/api', formRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] },
});

io.on('connection', (socket) => {
  // Volunteers join a shared lobby to hear incoming student requests
  socket.on('volunteer:online', () => {
    socket.join('volunteers-lobby');
  });

  // 1. Student requests a volunteer
  socket.on('volunteer:request', async ({ studentId, studentName, service }) => {
    const session = await Session.create({ studentId, service, status: 'waiting' });
    socket.join(session._id.toString());

    io.to('volunteers-lobby').emit('volunteer:incoming-request', {
      sessionId: session._id.toString(),
      studentName,
      service,
    });
  });

  // 2. Volunteer accepts the request
  socket.on('volunteer:accept', async ({ sessionId, volunteerId, volunteerName }) => {
    await Session.findByIdAndUpdate(sessionId, { volunteerId, status: 'active' });
    await User.findByIdAndUpdate(volunteerId, { available: false });

    socket.join(sessionId);
    io.to(sessionId).emit('volunteer:matched', { sessionId, volunteerName });
  });

  // 3. Join room & relay WebRTC signaling
  socket.on('call:join', ({ sessionId }) => {
    socket.join(sessionId);
    socket.to(sessionId).emit('call:peer-joined');
  });

  socket.on('webrtc:offer', ({ sessionId, offer }) => {
    socket.to(sessionId).emit('webrtc:offer', { offer });
  });

  socket.on('webrtc:answer', ({ sessionId, answer }) => {
    socket.to(sessionId).emit('webrtc:answer', { answer });
  });

  socket.on('webrtc:ice-candidate', ({ sessionId, candidate }) => {
    socket.to(sessionId).emit('webrtc:ice-candidate', { candidate });
  });

  socket.on('call:end', ({ sessionId }) => {
    io.to(sessionId).emit('call:end');
  });

  // Let each user join their personal room for instant notifications
  socket.on('user:register', ({ userId }) => {
    if (userId) socket.join(`user:${userId}`);
  });

  // Notify volunteer immediately when a student books a slot
  socket.on('booking:new', ({ volunteerId }) => {
    io.to(`user:${volunteerId}`).emit('booking:new');
  });

  // Notify student when volunteer accepts their booked appointment
  socket.on('booking:accepted', ({ studentId, bookingId, sessionId, volunteerName, slot }) => {
    io.to(`user:${studentId}`).emit('booking:accepted', {
      bookingId,
      sessionId,
      volunteerName,
      slot,
    });
  });

  // In-call live chat
  socket.on('call:chat', ({ sessionId, senderName, text }) => {
    io.to(sessionId).emit('call:chat', {
      senderName,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => console.error('MongoDB connection error:', err));