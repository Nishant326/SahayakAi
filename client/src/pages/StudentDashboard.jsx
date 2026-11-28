import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, CheckSquare, Video,
  GraduationCap, FileText, Home, Building2, Loader2
} from 'lucide-react';
import api from '../api';
import socket from '../socket';
import Navbar from '../components/Navbar';

const SERVICES = [
  { name: 'Post-Matric Scholarship', icon: GraduationCap, sample: 'What does Bonafide Certificate mean?' },
  { name: 'Income Certificate', icon: FileText, sample: 'Whose income is counted for family annual income?' },
  { name: 'Domicile Certificate', icon: Home, sample: 'What proof of residence is accepted for domicile?' },
  { name: 'College Admission Form', icon: Building2, sample: 'What is a Migration Certificate and when is it needed?' },
];

export default function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  const [service, setService] = useState(SERVICES[0].name);
  const [language, setLanguage] = useState('English');
  const [question, setQuestion] = useState('');
  const [explanation, setExplanation] = useState('');
  const [checklist, setChecklist] = useState(null);
  const [checkedDocs, setCheckedDocs] = useState({});
  const [loadingAI, setLoadingAI] = useState(false);
  const [waitingVolunteer, setWaitingVolunteer] = useState(false);

  useEffect(() => {
    socket.connect();
    socket.on('volunteer:matched', ({ sessionId }) => {
      setWaitingVolunteer(false);
      navigate(`/call/${sessionId}`);
    });
    return () => socket.off('volunteer:matched');
  }, [navigate]);

  const askAI = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoadingAI(true);
    try {
      const { data } = await api.post('/ai/explain-form', { service, question, language });
      setExplanation(data.explanation);
    } finally {
      setLoadingAI(false);
    }
  };

  const fetchChecklist = async () => {
    setLoadingAI(true);
    setCheckedDocs({});
    try {
      const { data } = await api.post('/ai/document-checklist', { service, language });
      setChecklist(data);
    } finally {
      setLoadingAI(false);
    }
  };

  const toggleDoc = (idx) => {
    setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const totalDocs = checklist?.documents?.length || 0;
  const completedDocs = Object.values(checkedDocs).filter(Boolean).length;
  const progress = totalDocs ? Math.round((completedDocs / totalDocs) * 100) : 0;

  const requestVolunteer = () => {
    setWaitingVolunteer(true);
    socket.emit('volunteer:request', {
      studentId: user.id,
      studentName: user.name,
      service,
    });
  };

  const activeServiceObj = SERVICES.find((s) => s.name === service) || SERVICES[0];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <div className="max-w-6xl w-full mx-auto px-4 md:px-6 py-8 space-y-6">
        {/* Workspace Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-200/80">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Welcome, {user.name || 'Student'}</h1>
            <p className="text-xs text-slate-500">Sahayak AI • Student Workspace</p>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-full">
            {['English', 'Hindi'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  language === lang ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-600'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Service Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {SERVICES.map((item) => {
            const Icon = item.icon;
            const active = service === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setService(item.name)}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-orange-600 text-white border-orange-600 shadow-md shadow-orange-600/20'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                }`}
              >
                <Icon className={`w-5 h-5 mb-2 ${active ? 'text-white' : 'text-orange-600'}`} />
                <p className="text-sm font-semibold leading-snug">{item.name}</p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: AI Explainer & Checklist */}
          <section className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Ask AI Form Assistant</h2>
              <button
                type="button"
                onClick={() => setQuestion(activeServiceObj.sample)}
                className="text-xs bg-amber-100 text-amber-900 hover:bg-amber-200 px-3 py-1 rounded-full font-semibold cursor-pointer"
              >
                Try sample question
              </button>
            </div>

            <form onSubmit={askAI} className="space-y-3">
              <textarea
                rows={3}
                placeholder={`Ask anything about ${service}...`}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loadingAI}
                  className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer shadow-sm"
                >
                  {loadingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {loadingAI ? 'Thinking...' : `Explain in ${language}`}
                </button>
                <button
                  type="button"
                  onClick={fetchChecklist}
                  disabled={loadingAI}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer shadow-sm"
                >
                  <CheckSquare className="w-4 h-4" /> Generate Checklist
                </button>
              </div>
            </form>

            {explanation && (
              <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {explanation}
              </div>
            )}

            {checklist && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Document Checklist • {checklist.service}</h3>
                  <span className="text-xs font-semibold text-emerald-700">{completedDocs}/{totalDocs} ready ({progress}%)</span>
                </div>
                <div className="w-full bg-emerald-200/70 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
                <ul className="space-y-2 pt-1">
                  {checklist.documents?.map((doc, idx) => (
                    <li
                      key={idx}
                      onClick={() => toggleDoc(idx)}
                      className={`flex items-start gap-3 p-2.5 rounded-xl border cursor-pointer transition ${
                        checkedDocs[idx] ? 'bg-white/80 border-emerald-300 opacity-75' : 'bg-white border-slate-200'
                      }`}
                    >
                      <input type="checkbox" checked={!!checkedDocs[idx]} onChange={() => {}} className="mt-1 accent-emerald-600" />
                      <div className="text-sm">
                        <span className={`font-semibold ${checkedDocs[idx] ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                          {doc.name}
                        </span>
                        <p className="text-xs text-slate-600">{doc.whyNeeded}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-slate-500">{checklist.note}</p>
              </div>
            )}
          </section>

          {/* Right Column: Live Volunteer Card */}
          <aside className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-block bg-amber-400/20 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full">
                Live Human Support
              </span>
              <h2 className="text-xl font-bold">Need 1-on-1 Guidance?</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Connect with an available volunteer for live audio/video help and screen sharing on your{' '}
                <strong className="text-white">{service}</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={requestVolunteer}
              disabled={waitingVolunteer}
              className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 disabled:bg-orange-400 text-white font-semibold py-3.5 rounded-full text-sm transition cursor-pointer shadow-md"
            >
              {waitingVolunteer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
              {waitingVolunteer ? 'Finding Volunteer...' : 'Request Live Volunteer'}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}