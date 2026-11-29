import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles, CheckSquare, GraduationCap, FileText,
  Briefcase, Building2, Loader2, ArrowRight
} from 'lucide-react';
import api from '../api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SERVICES = [
  {
    name: 'SSC Exams (CGL / CHSL / GD)',
    icon: Briefcase,
    sample: 'What is SSC One-Time Registration (OTR) and what photo/signature rules apply?',
  },
  {
    name: 'JEE Main / NTA Admissions',
    icon: Building2,
    sample: 'What documents are needed for JEE Main Session 1 registration and category certificate?',
  },
  {
    name: 'NSP & Post-Matric Scholarships',
    icon: GraduationCap,
    sample: 'How do I get my 14-digit NSP OTR number and what is a Bonafide Certificate?',
  },
  {
    name: 'Income & Domicile Certificates',
    icon: FileText,
    sample: 'Whose income is counted for family annual income and what residence proofs work?',
  },
];

export default function AIAssistantPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const formFromUrl = searchParams.get('form');
  const [service, setService] = useState(formFromUrl || SERVICES[0].name);
  const [language, setLanguage] = useState('English');
  const [question, setQuestion] = useState(
    formFromUrl ? `Explain eligibility, key steps, and required documents for ${formFromUrl}.` : ''
  );
  const [explanation, setExplanation] = useState('');
  const [checklist, setChecklist] = useState(null);
  const [checkedDocs, setCheckedDocs] = useState({});
  const [loadingAI, setLoadingAI] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (formFromUrl) {
      setService(formFromUrl);
      setQuestion(`Explain eligibility, key steps, and required documents for ${formFromUrl}.`);
    }
  }, [formFromUrl]);

  const activeServiceObj = SERVICES.find((s) => s.name === service) || SERVICES[0];

  const askAI = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/auth');
    if (!question.trim()) return;
    setError('');
    setLoadingAI(true);
    try {
      const { data } = await api.post('/ai/explain-form', { service, question, language });
      setExplanation(data.explanation);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not get AI response.');
    } finally {
      setLoadingAI(false);
    }
  };

  const fetchChecklist = async () => {
    if (!user) return navigate('/auth');
    setError('');
    setLoadingAI(true);
    setCheckedDocs({});
    try {
      const { data } = await api.post('/ai/document-checklist', { service, language });
      setChecklist(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate checklist.');
    } finally {
      setLoadingAI(false);
    }
  };

  const toggleDoc = (idx) => setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  const totalDocs = checklist?.documents?.length || 0;
  const completedDocs = Object.values(checkedDocs).filter(Boolean).length;
  const progress = totalDocs ? Math.round((completedDocs / totalDocs) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <main className="max-w-4xl w-full mx-auto px-4 md:px-6 py-10 flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Sahayak AI Assistant</h1>
            <p className="text-sm text-slate-600 mt-1">
              Ask about any govt exam, scholarship, or certificate in simple Hindi or English.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-slate-200 p-1 rounded-full shadow-sm">
            {['English', 'Hindi'].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  language === lang ? 'bg-orange-600 text-white' : 'text-slate-600'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Service Cards */}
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
                    ? 'bg-orange-600 text-white border-orange-600 shadow-md'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                }`}
              >
                <Icon className={`w-5 h-5 mb-2 ${active ? 'text-white' : 'text-orange-600'}`} />
                <p className="text-sm font-semibold">{item.name}</p>
              </button>
            );
          })}
        </div>

        {/* Custom Form Input + AI Question & Checklist Card */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Form / Exam Name (or type any other form)
              </label>
              <input
                type="text"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900"
              />
            </div>

            <button
              type="button"
              onClick={() => setQuestion(activeServiceObj.sample)}
              className="text-xs bg-amber-100 text-amber-900 hover:bg-amber-200 px-3 py-1.5 rounded-full font-semibold cursor-pointer mt-4"
            >
              Try sample question
            </button>
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl">{error}</p>}

          <form onSubmit={askAI} className="space-y-3">
            <textarea
              rows={3}
              placeholder={`Type your question about ${service}...`}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full border border-slate-300 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={loadingAI}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                {loadingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loadingAI ? 'Thinking...' : `Explain in ${language}`}
              </button>
              <button
                type="button"
                onClick={fetchChecklist}
                disabled={loadingAI}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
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

        <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold">Still need personal guidance?</p>
            <p className="text-xs text-slate-300">Browse available volunteers or book a 1-on-1 video slot.</p>
          </div>
          <button
            onClick={() => navigate('/volunteers')}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold px-5 py-2.5 rounded-full cursor-pointer"
          >
            Find a Volunteer <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}