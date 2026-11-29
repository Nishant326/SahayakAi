import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video, BellRing, User, Mail, Shield, Sparkles, CalendarCheck
} from 'lucide-react';
import api from '../api';
import socket from '../socket';
import Navbar from '../components/Navbar';

export default function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    socket.connect();
    socket.emit('user:register', { userId: user.id });

    socket.on('volunteer:matched', ({ sessionId }) => {
      navigate(`/call/${sessionId}`);
    });

    socket.on('booking:accepted', (data) => {
      setNotification(data);
      api.get('/bookings/my-bookings').then(({ data: list }) => setBookings(list)).catch(() => {});
    });

    api.get('/bookings/my-bookings').then(({ data }) => setBookings(data)).catch(() => {});

    return () => {
      socket.off('volunteer:matched');
      socket.off('booking:accepted');
    };
  }, [navigate, user.id]);

  const sendReply = async (bookingId) => {
    const text = replyText[bookingId];
    if (!text?.trim()) return;
    const { data } = await api.post(`/bookings/${bookingId}/message`, { text });
    setBookings((prev) => prev.map((b) => (b._id === bookingId ? data : b)));
    setReplyText((prev) => ({ ...prev, [bookingId]: '' }));
  };

  const cancelBooking = async (bookingId) => {
    const { data } = await api.patch(`/bookings/${bookingId}/cancel`);
    setBookings((prev) => prev.map((b) => (b._id === bookingId ? data : b)));
  };

  const removeBooking = async (bookingId) => {
    await api.delete(`/bookings/${bookingId}`);
    setBookings((prev) => prev.filter((b) => b._id !== bookingId));
  };

  const acceptedBooking = bookings.find((b) => b.status === 'accepted' && b.sessionId);
  const activeCount = bookings.filter((b) => b.status === 'processing' || b.status === 'accepted').length;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <div className="max-w-5xl w-full mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Notification Banner to Join Appointment */}
        {(notification || acceptedBooking) && (
          <div className="bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-md flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BellRing className="w-6 h-6 text-emerald-100 animate-bounce shrink-0" />
              <div>
                <p className="font-bold text-sm">
                  Appointment Accepted! {notification?.volunteerName || acceptedBooking?.volunteerId?.name || 'Your volunteer'} is ready.
                </p>
                <p className="text-xs text-emerald-100">
                  Slot: {notification?.slot || acceptedBooking?.slot} — Click Join Appointment to enter the video call.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/call/${notification?.sessionId || acceptedBooking?.sessionId}`)}
              className="bg-white text-emerald-700 hover:bg-emerald-50 font-bold px-5 py-2.5 rounded-full text-sm cursor-pointer shadow-sm"
            >
              Join Appointment
            </button>
          </div>
        )}

        {/* User Information & Quick Actions */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-orange-700 flex items-center justify-center shrink-0">
              <User className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold text-slate-900">{user.name || 'Student'}</h1>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {user.email || 'Not set'}
                </span>
                <span className="inline-flex items-center gap-1.5 capitalize">
                  <Shield className="w-3.5 h-3.5 text-orange-600" /> Role: {user.role || 'student'}
                </span>
              </div>
              <div className="flex gap-3 pt-1 text-xs font-semibold">
                <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                  Total Bookings: {bookings.length}
                </span>
                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                  Active: {activeCount}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/ai-assistant')}
              className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2.5 rounded-full text-sm transition cursor-pointer shadow-sm"
            >
              <Sparkles className="w-4 h-4" /> Open AI Assistant
            </button>
            <button
              type="button"
              onClick={() => navigate('/volunteers')}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-full text-sm transition cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" /> Book a Volunteer
            </button>
          </div>
        </section>

        {/* Student Booked Slots & Messages */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">My Booked Slots & Messages ({bookings.length})</h2>
            <button
              type="button"
              onClick={() => navigate('/volunteers')}
              className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
            >
              + Book Slot
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">No booked slots yet</p>
              <p className="text-xs text-slate-500">Visit the Volunteers page to book a 1-on-1 slot.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((b) => (
                <div key={b._id} className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-slate-50/60">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{b.volunteerId?.name || 'Volunteer'}</p>
                      <p className="text-xs text-slate-600">
                        {b.service} • <span className="font-semibold text-orange-700">{b.slot}</span>
                      </p>
                    </div>

                    {b.status === 'accepted' && b.sessionId ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/call/${b.sessionId}`)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-full cursor-pointer shadow-sm"
                      >
                        Join Appointment
                      </button>
                    ) : b.status === 'cancelled' ? (
                      <span className="text-[11px] font-semibold bg-red-100 text-red-700 px-2.5 py-1 rounded-full">
                        Cancelled
                      </span>
                    ) : b.status === 'completed' ? (
                      <span className="text-[11px] font-semibold bg-teal-100 text-teal-800 px-2.5 py-1 rounded-full">
                        Completed
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                        Processing
                      </span>
                    )}
                  </div>

                  {/* Messages Box */}
                  <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Messages with Volunteer
                    </p>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {b.messages?.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No messages yet.</p>
                      ) : (
                        b.messages.map((m, idx) => (
                          <div key={idx} className="bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 text-xs">
                            <span className="font-semibold text-slate-900">{m.senderName}: </span>
                            <span className="text-slate-700">{m.text}</span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Reply to volunteer..."
                        value={replyText[b._id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [b._id]: e.target.value })}
                        className="flex-1 border border-slate-300 bg-white rounded-full px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => sendReply(b._id)}
                        className="bg-slate-900 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  </div>

                  {/* Cancel & Remove Actions */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 capitalize">
                      Status: <strong>{b.status}</strong>
                    </span>
                    <div className="flex gap-3">
                      {b.status === 'processing' && (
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
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Immediate Join Call Popup when Volunteer Accepts */}
      {notification && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-3xl shadow-2xl border border-emerald-200 p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <Video className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900">Volunteer Accepted!</h3>
              <p className="text-sm text-slate-600">
                <strong>{notification.volunteerName}</strong> is ready for your 1-on-1 session ({notification.slot}).
              </p>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setNotification(null)}
                className="flex-1 border border-slate-300 text-slate-700 font-semibold py-2.5 rounded-full text-sm cursor-pointer"
              >
                Later
              </button>
              <button
                type="button"
                onClick={() => navigate(`/call/${notification.sessionId}`)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-full text-sm cursor-pointer shadow-md"
              >
                Join Call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}