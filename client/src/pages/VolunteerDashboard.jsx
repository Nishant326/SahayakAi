import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Radio, UserCheck, Inbox, History } from 'lucide-react';
import api from '../api';
import socket from '../socket';
import Navbar from '../components/Navbar';

export default function VolunteerDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();
  const [online, setOnline] = useState(false);
  const [tab, setTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [pastSessions, setPastSessions] = useState([]);

  useEffect(() => {
    socket.connect();
    socket.on('volunteer:incoming-request', (req) => {
      setRequests((prev) => [req, ...prev]);
    });
    socket.on('volunteer:matched', ({ sessionId }) => {
      navigate(`/call/${sessionId}`);
    });

    api.get('/sessions/my-sessions').then(({ data }) => setPastSessions(data)).catch(() => {});

    return () => {
      socket.off('volunteer:incoming-request');
      socket.off('volunteer:matched');
    };
  }, [navigate]);

  const toggleAvailability = async () => {
    const next = !online;
    await api.patch('/volunteers/availability', { available: next });
    setOnline(next);
    if (next) socket.emit('volunteer:online');
  };

  const acceptRequest = (sessionId) => {
    socket.emit('volunteer:accept', {
      sessionId,
      volunteerId: user.id,
      volunteerName: user.name,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <div className="max-w-4xl w-full mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Status Header Card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-wrap justify-between items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-slate-900">
              Volunteer Dashboard • {user.name || 'Volunteer'}
            </h1>
            <div className="flex items-center gap-2 text-sm">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  online ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span className={online ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                {online ? 'Online — ready for incoming student requests' : 'Offline — toggle online to receive requests'}
              </span>
            </div>
          </div>

          <button
            onClick={toggleAvailability}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition cursor-pointer shadow-sm ${
              online ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-900 hover:bg-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            {online ? 'Online (Click to Pause)' : 'Go Online'}
          </button>
        </div>

        {/* Volunteer Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setTab('requests')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
              tab === 'requests' ? 'bg-orange-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            <Inbox className="w-4 h-4" /> Incoming Requests ({requests.length})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
              tab === 'history' ? 'bg-orange-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            <History className="w-4 h-4" /> Past Sessions ({pastSessions.length})
          </button>
        </div>

        {tab === 'requests' ? (
          requests.length === 0 ? (
            <div className="bg-white/80 border border-dashed border-slate-300 rounded-3xl p-10 text-center space-y-2">
              <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                {online ? 'Listening for student requests...' : 'You are currently offline'}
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
                      <p className="font-bold text-slate-900">{r.studentName}</p>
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
          )
        ) : (
          <div className="space-y-3">
            {pastSessions.length === 0 ? (
              <div className="bg-white/80 border border-dashed border-slate-300 rounded-3xl p-10 text-center text-sm text-slate-500">
                No completed consultations yet.
              </div>
            ) : (
              pastSessions.map((s) => (
                <div key={s._id} className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{s.service}</p>
                    <p className="text-xs text-slate-500">{new Date(s.createdAt).toLocaleString()}</p>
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