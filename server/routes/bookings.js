const express = require("express");
const Session = require("../models/Session");
const crypto = require("crypto");
const User = require("../models/User");
const Booking = require("../models/Booking");
const auth = require("../middleware/auth");

const router = express.Router();

// 1. Public list of all volunteers (online/offline + timings)
router.get("/volunteers", async (req, res) => {
  const volunteers = await User.find({ role: 'volunteer' })
  .select('name available availableSlots fee specialty rating ratingCount photoUrl bio upiId qrCodeUrl')
  .sort({ available: -1, name: 1 });
  res.json(volunteers);
});

// 2. Volunteer updates their available time slots
router.patch("/volunteers/slots", auth, async (req, res) => {
  const { availableSlots, fee, specialty, photoUrl, bio, upiId, qrCodeUrl } = req.body;
const updated = await User.findByIdAndUpdate(
  req.user.id,
  {
    ...(availableSlots && { availableSlots }),
    ...(fee !== undefined && { fee }),
    ...(specialty && { specialty }),
    ...(photoUrl !== undefined && { photoUrl }),
    ...(bio !== undefined && { bio }),
    ...(upiId !== undefined && { upiId }),
    ...(qrCodeUrl !== undefined && { qrCodeUrl }),
  },
  { new: true }
).select('-passwordHash');
});

// 3. Create payment order (Razorpay if configured, else test order)
router.post("/bookings/create-order", auth, async (req, res) => {
  try {
    const { amount = 49 } = req.body;

    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      const Razorpay = require("razorpay");
      const rzp = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      const order = await rzp.orders.create({
        amount: amount * 100, // in paise
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
      });
      return res.json({
        mode: "razorpay",
        key: process.env.RAZORPAY_KEY_ID,
        order,
      });
    }

    // Hackathon Test Mode fallback when Razorpay keys are not in .env
    res.json({
      mode: "test",
      order: {
        id: `test_order_${Date.now()}`,
        amount: amount * 100,
        currency: "INR",
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to create payment order" });
  }
});

// 4. Verify payment & save pre-booked slot
router.post("/bookings/confirm", auth, async (req, res) => {
  try {
    const {
      volunteerId,
      service,
      slot,
      amount = 49,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (process.env.RAZORPAY_KEY_SECRET && razorpay_signature) {
      const expected = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (expected !== razorpay_signature) {
        return res.status(400).json({ message: "Payment verification failed" });
      }
    }

    const booking = await Booking.create({
      studentId: req.user.id,
      volunteerId,
      service,
      slot,
      amount,
      paymentStatus: "paid",
      paymentId: razorpay_payment_id || `test_pay_${Date.now()}`,
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: "Failed to confirm booking" });
  }
});

// 5. Get bookings for logged-in student or volunteer
router.get("/bookings/my-bookings", auth, async (req, res) => {
  const filter =
    req.user.role === "volunteer"
      ? { volunteerId: req.user.id }
      : { studentId: req.user.id };

  const bookings = await Booking.find(filter)
    .populate("studentId", "name email")
    .populate("volunteerId", "name available")
    .sort({ createdAt: -1 });

  res.json(bookings);
});

// 6. Send a message on a booking (volunteer -> student or student -> volunteer)
router.post("/bookings/:id/message", auth, async (req, res) => {
  const { text } = req.body;
  if (!text?.trim())
    return res.status(400).json({ message: "Message text required" });

  const sender = await User.findById(req.user.id).select("name role");
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        messages: {
          senderRole: sender.role,
          senderName: sender.name,
          text: text.trim(),
        },
      },
    },
    { new: true },
  )
    .populate("studentId", "name email")
    .populate("volunteerId", "name available");

  res.json(booking);
});

// 7. Volunteer accepts a pre-booked appointment & creates its call room
router.patch("/bookings/:id/accept", auth, async (req, res) => {
  try {
    const existing = await Booking.findById(req.params.id);
    if (!existing)
      return res.status(404).json({ message: "Booking not found" });

    const session = await Session.create({
      studentId: existing.studentId,
      volunteerId: req.user.id,
      service: existing.service,
      status: "active",
    });

    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "accepted", sessionId: session._id.toString() },
      { new: true },
    )
      .populate("studentId", "name email")
      .populate("volunteerId", "name available");

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to accept appointment" });
  }
});
// 8. Cancel a booking
router.patch("/bookings/:id/cancel", auth, async (req, res) => {
  const updated = await Booking.findByIdAndUpdate(
    req.params.id,
    { status: "cancelled" },
    { new: true },
  )
    .populate("studentId", "name email")
    .populate("volunteerId", "name available");
  res.json(updated);
});

// 9. Remove (delete) a booking
router.delete("/bookings/:id", auth, async (req, res) => {
  await Booking.findByIdAndDelete(req.params.id);
  res.json({ deleted: true, id: req.params.id });
});

module.exports = router;
