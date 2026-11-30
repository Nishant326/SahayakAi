import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  Video,
  CalendarCheck,
  UserCheck,
  Hourglass,
  CheckCircle2,
} from "lucide-react";
import api from "../api";
import socket from "../socket";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PaymentModal from "../components/PaymentModal";

const SERVICES = [
  "SSC Exams (CGL / CHSL / GD)",
  "JEE Main / NTA Admissions",
  "NSP & Post-Matric Scholarships",
  "Income & Domicile Certificates",
  "College Admission Form",
];

export default function VolunteersPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [volunteers, setVolunteers] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [selectedService, setSelectedService] = useState(SERVICES[0]);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [bookingTarget, setBookingTarget] = useState(null);

  useEffect(() => {
    api
      .get("/volunteers")
      .then(({ data }) => setVolunteers(data))
      .catch(() => {});
    if (user) {
      api
        .get("/bookings/my-bookings")
        .then(({ data }) => setMyBookings(data))
        .catch(() => {});
    }
  }, [user?.id]);

  const connectDirectly = () => {
    if (!user) return navigate("/auth");
    socket.connect();
    socket.emit("volunteer:request", {
      studentId: user.id,
      studentName: user.name,
      service: selectedService,
    });
    navigate("/student");
  };

  const openBookingPayment = (volunteer) => {
    if (!user) return navigate("/auth");
    const slot =
      selectedSlots[volunteer._id] ||
      volunteer.availableSlots?.[0] ||
      "10:00 AM - 11:00 AM";
    setBookingTarget({ volunteer, slot });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <main className="max-w-6xl w-full mx-auto px-6 py-12 flex-1 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Available Volunteers
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Connect live with an online volunteer or book a 1-on-1 time slot.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">
              Form Topic:
            </label>
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="border border-slate-300 bg-white rounded-full px-4 py-2 text-sm font-medium"
            >
              {SERVICES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {volunteers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            No volunteers registered yet. Register a volunteer account to see
            them listed here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {volunteers.map((v) => {
              const activeSlot =
                selectedSlots[v._id] ||
                v.availableSlots?.[0] ||
                "10:00 AM - 11:00 AM";

              const existingBooking = myBookings.find(
                (b) =>
                  (b.volunteerId?._id || b.volunteerId) === v._id &&
                  b.slot === activeSlot
              );

              return (
                <div
                  key={v._id}
                  className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {v.photoUrl ? (
                          <img
                            src={v.photoUrl}
                            alt={v.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-amber-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-amber-100 text-orange-700 flex items-center justify-center shrink-0">
                            <UserCheck className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <h2 className="font-bold text-slate-900">{v.name}</h2>
                          <p className="text-xs text-slate-500">
                            Fee: ₹{v.fee ?? 49} / slot •{" "}
                            <span className="font-semibold text-amber-600">
                              {v.ratingCount > 0
                                ? `★ ${v.rating} (${v.ratingCount})`
                                : "New"}
                            </span>
                          </p>
                          <span className="inline-block mt-1 bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                            {v.specialty || "Scholarships & Govt Forms"}
                          </span>
                        </div>
                      </div>

                      {/* Blinking Online / Offline Badge */}
                      <span
                        className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${
                          v.available
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <span className="relative flex h-2.5 w-2.5">
                          {v.available && (
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          )}
                          <span
                            className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                              v.available ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                        </span>
                        {v.available ? "Online" : "Offline"}
                      </span>
                    </div>

                    {v.bio && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {v.bio}
                      </p>
                    )}

                    {/* Timing Slots */}
                    <div className="space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-orange-600" />{" "}
                        Available Timings
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(v.availableSlots?.length
                          ? v.availableSlots
                          : ["10:00 AM - 11:00 AM"]
                        ).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setSelectedSlots({
                                ...selectedSlots,
                                [v._id]: slot,
                              })
                            }
                            className={`text-xs px-3 py-1.5 rounded-full border transition cursor-pointer ${
                              activeSlot === slot
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    {existingBooking?.status === "completed" && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-xl">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Previous Meet
                        Completed
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-2">
                    

                    {existingBooking?.status === "processing" ? (
                      <button
                        disabled
                        className="w-full flex items-center justify-center gap-2 bg-amber-100 text-amber-800 border border-amber-300 font-semibold py-2.5 rounded-full text-sm cursor-not-allowed"
                      >
                        <Hourglass className="w-4 h-4 animate-spin" /> Pending
                        Meet (Booked)
                      </button>
                    ) : existingBooking?.status === "accepted" &&
                      existingBooking?.sessionId ? (
                      <button
                        onClick={() =>
                          navigate(`/call/${existingBooking.sessionId}`)
                        }
                        className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-full text-sm transition cursor-pointer shadow-md"
                      >
                        <Video className="w-4 h-4" /> Join Accepted Meet
                      </button>
                    ) : (
                      <button
                        onClick={() => openBookingPayment(v)}
                        className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2.5 rounded-full text-sm transition cursor-pointer"
                      >
                        <CalendarCheck className="w-4 h-4" />
                        {existingBooking?.status === "completed"
                          ? `Book Slot Again (₹${v.fee ?? 49})`
                          : `Book Slot (₹${v.fee ?? 49})`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      {bookingTarget && (
        <PaymentModal
          volunteer={bookingTarget.volunteer}
          service={selectedService}
          slot={bookingTarget.slot}
          onClose={() => setBookingTarget(null)}
          onSuccess={(newBooking) => {
            socket.connect();
            socket.emit("booking:new", {
              volunteerId: bookingTarget.volunteer._id,
            });
            setMyBookings((prev) => [newBooking, ...prev]);
            setBookingTarget(null);
            navigate("/student");
          }}
        />
      )}
    </div>
  );
}