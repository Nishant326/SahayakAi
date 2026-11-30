import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  Radio,
  UserCheck,
  Inbox,
  History,
  CalendarCheck,
  Star,
  Briefcase,
} from "lucide-react";
import api from "../api";
import socket from "../socket";
import Navbar from "../components/Navbar";

export default function VolunteerDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const navigate = useNavigate();

  const [online, setOnline] = useState(false);
  const [tab, setTab] = useState("bookings");
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [pastSessions, setPastSessions] = useState([]);

  const [slotInput, setSlotInput] = useState(
    "10:00 AM - 11:00 AM, 4:00 PM - 5:00 PM"
  );
  const [feeInput, setFeeInput] = useState(user.fee ?? 49);
  const [specialtyInput, setSpecialtyInput] = useState(
    user.specialty || "SSC & Govt Exams"
  );
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl || "");
  const [bio, setBio] = useState(user.bio || "");
  const [upiId, setUpiId] = useState(user.upiId || "");
  const [qrCodeUrl, setQrCodeUrl] = useState(user.qrCodeUrl || "");
  const [rating, setRating] = useState(user.rating ?? 0);
  const [ratingCount, setRatingCount] = useState(user.ratingCount ?? 0);
  const [savedMsg, setSavedMsg] = useState("");
  const [msgText, setMsgText] = useState({});

  useEffect(() => {
    socket.connect();
    socket.emit("user:register", { userId: user.id });

    socket.on("volunteer:incoming-request", (req) => {
      setRequests((prev) => [req, ...prev]);
    });
    socket.on("volunteer:matched", ({ sessionId }) => {
      navigate(`/call/${sessionId}`);
    });
    socket.on("booking:new", () => {
      api
        .get("/bookings/my-bookings")
        .then(({ data }) => setBookings(data))
        .catch(() => {});
    });

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (data?.specialty) setSpecialtyInput(data.specialty);
        if (data?.availableSlots?.length)
          setSlotInput(data.availableSlots.join(", "));
        if (data?.fee !== undefined) setFeeInput(data.fee);
        if (data?.photoUrl) setPhotoUrl(data.photoUrl);
        if (data?.bio) setBio(data.bio);
        if (data?.upiId) setUpiId(data.upiId);
        if (data?.qrCodeUrl) setQrCodeUrl(data.qrCodeUrl);
        if (data?.rating !== undefined) setRating(data.rating);
        if (data?.ratingCount !== undefined) setRatingCount(data.ratingCount);
        setOnline(Boolean(data?.available));
      })
      .catch(() => {});

    api
      .get("/sessions/my-sessions")
      .then(({ data }) => setPastSessions(data))
      .catch(() => {});
    api
      .get("/bookings/my-bookings")
      .then(({ data }) => setBookings(data))
      .catch(() => {});

    return () => {
      socket.off("volunteer:incoming-request");
      socket.off("volunteer:matched");
      socket.off("booking:new");
    };
  }, [navigate, user.id]);

  const handleImageUpload = (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) {
      alert("Please choose an image smaller than 500KB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setter(reader.result);
    reader.readAsDataURL(file);
  };

  const toggleAvailability = async () => {
    const next = !online;
    await api.patch("/volunteers/availability", { available: next });
    setOnline(next);
    if (next) socket.emit("volunteer:online");
  };

  const acceptRequest = (sessionId) => {
    socket.emit("volunteer:accept", {
      sessionId,
      volunteerId: user.id,
      volunteerName: user.name,
    });
  };

  const acceptBooking = async (booking) => {
    const { data } = await api.patch(`/bookings/${booking._id}/accept`);
    setBookings((prev) => prev.map((b) => (b._id === booking._id ? data : b)));

    socket.emit("booking:accepted", {
      studentId: booking.studentId?._id || booking.studentId,
      bookingId: data._id,
      sessionId: data.sessionId,
      volunteerName: user.name,
      slot: data.slot,
    });
  };

  const cancelBooking = async (bookingId) => {
    const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
    setBookings((prev) => prev.map((b) => (b._id === bookingId ? data : b)));
  };

  const removeBooking = async (bookingId) => {
    await api.delete(`/bookings/${bookingId}`);
    setBookings((prev) => prev.filter((b) => b._id !== bookingId));
  };

  const saveTimings = async (e) => {
    e.preventDefault();
    const availableSlots = slotInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await api.patch("/volunteers/slots", {
      availableSlots,
      fee: Number(feeInput),
      specialty: specialtyInput,
      photoUrl,
      bio,
      upiId,
      qrCodeUrl,
    });
    setSavedMsg("Saved!");
    setTimeout(() => setSavedMsg(""), 2000);
  };

  const sendMessageToStudent = async (bookingId) => {
    const text = msgText[bookingId];
    if (!text?.trim()) return;
    const { data } = await api.post(`/bookings/${bookingId}/message`, { text });
    setBookings((prev) => prev.map((b) => (b._id === bookingId ? data : b)));
    setMsgText((prev) => ({ ...prev, [bookingId]: "" }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <div className="max-w-4xl w-full mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Status Header Card with Photo, Field & Rating */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-start gap-4">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={user.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-amber-200 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-amber-100 text-orange-700 flex items-center justify-center shrink-0">
                <UserCheck className="w-7 h-7" />
              </div>
            )}

            <div className="space-y-2">
              <h1 className="text-xl font-extrabold text-slate-900">
                Volunteer Dashboard • {user.name || "Volunteer"}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 font-semibold px-3 py-1 rounded-full">
                  <Briefcase className="w-3.5 h-3.5 text-orange-600" />{" "}
                  {specialtyInput}
                </span>

                <span className="inline-flex items-center gap-1 bg-yellow-50 text-amber-900 border border-yellow-200 font-bold px-3 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  {ratingCount > 0
                    ? `${rating} (${ratingCount} reviews)`
                    : "No ratings yet"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm pt-0.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    online ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                  }`}
                />
                <span
                  className={
                    online ? "text-emerald-700 font-semibold" : "text-slate-500"
                  }
                >
                  {online
                    ? "Online — ready for incoming student requests"
                    : "Offline — toggle online to receive requests"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={toggleAvailability}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition cursor-pointer shadow-sm ${
              online
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-slate-900 hover:bg-slate-800"
            }`}
          >
            <Radio className="w-4 h-4" />
            {online ? "Online (Click to Pause)" : "Go Online"}
          </button>
        </div>

        {/* Set Profile, Timings, Work Type, Fee & QR Code */}
        <form
          onSubmit={saveTimings}
          className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-4"
        >
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Available Slots (comma separated)
              </label>
              <input
                type="text"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="min-w-[190px]">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Working Field / Specialty
              </label>
              <select
                value={specialtyInput}
                onChange={(e) => setSpecialtyInput(e.target.value)}
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
              >
                <option>SSC & Govt Exams</option>
                <option>JEE Main & Admissions</option>
                <option>NSP & Scholarships</option>
                <option>Income & Domicile Certificates</option>
                <option>All Official Forms</option>
              </select>
            </div>

            <div className="w-24">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fee (₹)
              </label>
              <input
                type="number"
                value={feeInput}
                onChange={(e) => setFeeInput(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Bio / Experience
              </label>
              <input
                type="text"
                placeholder="e.g., Helped 50+ students with SSC & NSP forms"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your UPI ID (for payments)
              </label>
              <input
                type="text"
                placeholder="e.g., nishant@okaxis"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Profile Photo (under 500KB)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, setPhotoUrl)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-amber-100 file:text-orange-800 file:font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment QR Code Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, setQrCodeUrl)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-emerald-100 file:text-emerald-800 file:font-semibold"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            {qrCodeUrl ? (
              <span className="text-xs text-emerald-700 font-semibold">
                QR Code uploaded
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Upload your UPI QR so students can scan & pay
              </span>
            )}
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-6 py-2.5 rounded-full cursor-pointer"
            >
              {savedMsg || "Save Profile & Timings"}
            </button>
          </div>
        </form>

        {/* Volunteer Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("bookings")}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
              tab === "bookings"
                ? "bg-orange-600 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            <CalendarCheck className="w-4 h-4" /> Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setTab("requests")}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
              tab === "requests"
                ? "bg-orange-600 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            <Inbox className="w-4 h-4" /> Live Requests ({requests.length})
          </button>
          <button
            onClick={() => setTab("history")}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
              tab === "history"
                ? "bg-orange-600 text-white shadow-sm"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            <History className="w-4 h-4" /> Past Sessions ({pastSessions.length})
          </button>
        </div>

        {/* Tab 1: Bookings, Accept & Messaging */}
        {tab === "bookings" && (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <div className="bg-white/80 border border-dashed border-slate-300 rounded-3xl p-10 text-center text-sm text-slate-500">
                No booked slots yet.
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b._id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div>
                      <p className="font-bold text-slate-900">
                        {b.studentId?.name || "Student"}
                      </p>
                      <p className="text-xs text-slate-600">
                        {b.service} •{" "}
                        <span className="font-semibold text-orange-700">
                          {b.slot}
                        </span>{" "}
                        •{" "}
                        <span className="text-emerald-700 font-semibold">
                          Paid ₹{b.amount}
                        </span>
                      </p>
                    </div>

                    {b.status === "accepted" && b.sessionId ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/call/${b.sessionId}`)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-full cursor-pointer"
                      >
                        Join Appointment
                      </button>
                    ) : b.status === "cancelled" ? (
                      <span className="text-xs font-semibold bg-red-100 text-red-700 px-3 py-1 rounded-full">
                        Cancelled
                      </span>
                    ) : b.status === "completed" ? (
                      <span className="text-xs font-semibold bg-teal-100 text-teal-800 px-3 py-1 rounded-full">
                        Completed
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => acceptBooking(b)}
                        className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2 rounded-full cursor-pointer"
                      >
                        Accept Appointment
                      </button>
                    )}
                  </div>

                  {/* Messages Box */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Messages with Student
                    </p>
                    <div className="space-y-1.5 max-h-28 overflow-y-auto">
                      {b.messages?.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">
                          No messages sent yet.
                        </p>
                      ) : (
                        b.messages.map((m, idx) => (
                          <div
                            key={idx}
                            className="bg-white border border-slate-100 rounded-lg px-2.5 py-1.5 text-xs"
                          >
                            <span className="font-semibold">
                              {m.senderName}:{" "}
                            </span>
                            {m.text}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Send message to student (e.g. Keep Aadhaar & Income proof ready)..."
                        value={msgText[b._id] || ""}
                        onChange={(e) =>
                          setMsgText({ ...msgText, [b._id]: e.target.value })
                        }
                        className="flex-1 border border-slate-300 bg-white rounded-full px-3.5 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => sendMessageToStudent(b._id)}
                        className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2 rounded-full cursor-pointer"
                      >
                        Send Message
                      </button>
                    </div>
                  </div>

                  {/* Cancel & Remove Actions */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 capitalize">
                      Status: <strong>{b.status}</strong>
                    </span>
                    <div className="flex gap-3">
                      {b.status === "processing" && (
                        <button
                          type="button"
                          onClick={() => cancelBooking(b._id)}
                          className="text-amber-700 hover:underline font-semibold cursor-pointer"
                        >
                          Cancel Booking
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeBooking(b._id)}
                        className="text-red-600 hover:underline font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Live Requests */}
        {tab === "requests" &&
          (requests.length === 0 ? (
            <div className="bg-white/80 border border-dashed border-slate-300 rounded-3xl p-10 text-center space-y-2">
              <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                {online
                  ? "Listening for student requests..."
                  : "You are currently offline"}
              </p>
              <p className="text-xs text-slate-500">
                {online
                  ? 'When a student clicks "Request Live Volunteer", their card will appear here.'
                  : 'Click "Go Online" above to start accepting live consultations.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div
                  key={r.sessionId}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 flex flex-wrap justify-between items-center gap-4 hover:border-orange-300 transition"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-orange-700 flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">
                        {r.studentName}
                      </p>
                      <span className="inline-block mt-1 bg-sky-50 text-sky-800 border border-sky-200 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {r.service}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => acceptRequest(r.sessionId)}
                    className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition cursor-pointer shadow-sm"
                  >
                    <Video className="w-4 h-4" /> Accept & Join Call
                  </button>
                </div>
              ))}
            </div>
          ))}

        {/* Tab 3: Past Sessions */}
        {tab === "history" && (
          <div className="space-y-3">
            {pastSessions.length === 0 ? (
              <div className="bg-white/80 border border-dashed border-slate-300 rounded-3xl p-10 text-center text-sm text-slate-500">
                No completed consultations yet.
              </div>
            ) : (
              pastSessions.map((s) => (
                <div
                  key={s._id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      {s.service}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(s.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700 capitalize">
                    {s.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}