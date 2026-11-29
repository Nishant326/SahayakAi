import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles, CheckSquare, GraduationCap, FileText,
  Briefcase, Building2, Loader2, ArrowRight, Copy, Check, HelpCircle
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
    sample: 'What documents are needed for JEE Main registration and category certificate?',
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

const QUICK_PROMPTS = [
  'Eligibility & age limit',
  'Step-by-step apply process',
  'Photo & signature size rules',
  'Common mistakes to avoid',
];

function FormattedAnswer({ text }) {
  const lines = text.split('\n').filter((line) => line.trim() !== '');

  const renderBold = (str) =>
    str.split(/(\*\*.*?\*\*)/g).map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      ) : (
        part
      )
    );

  return (
    <div className="space-y-2.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ') || /^\d+\./.test(trimmed);
        const clean = trimmed.replace(/^(\* |- |\d+\.\s*)/, '');

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2.5 bg-white/90 border border-amber-200/80 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 leading-relaxed">
              <span className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0" />
              <div>{renderBold(clean)}</div>
            </div>
          );
        }

        return (
          <p key={idx} className="text-sm text-slate-800 font-medium leading-relaxed">
            {renderBold(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export default function AIAssistantPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const formFromUrl = searchParams.get('form');
  const [service, setService] = useState(formFromUrl || SERVICES[0].name);
  const [question, setQuestion] = useState(
    formFromUrl ? `Explain eligibility, key steps, and required documents for ${formFromUrl}.` : ''
  );
  const [explanation, setExplanation] = useState('');
  const [checklist, setChecklist] = useState(null);
  const [checkedDocs, setCheckedDocs] = useState({});
  const [loadingAI, setLoadingAI] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (formFromUrl) {
      setService(formFromUrl);
      setQuestion(`Explain eligibility, key steps, and required documents for ${formFromUrl}.`);
    }
  }, [formFromUrl]);

  const activeServiceObj = SERVICES.find((s) => s.name === service) || SERVICES[0];

  const askAI = async (e, customQuestion) => {
    if (e) e.preventDefault();
    if (!user) return navigate('/auth');
    const q = (customQuestion ?? question).trim();
    if (!q) return;

    setError('');
    setExplanation('');
    setChecklist(null);
    setLoadingAI(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/ai/explain-form-stream`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ service, question: q, language: 'English' }),
        }
      );

      if (!response.ok) throw new Error('Could not get AI response.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      setLoadingAI(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const textChunk = decoder.decode(value, { stream: true });
        setExplanation((prev) => prev + textChunk);
      }
    } catch (err) {
      setError(err.message || 'Could not get AI response.');
      setLoadingAI(false);
    }
  };

  const fetchChecklist = async () => {
    if (!user) return navigate('/auth');
    setError('');
    setLoadingAI(true);
    setCheckedDocs({});
    try {
      const { data } = await api.post('/ai/document-checklist', {
        service,
        language: 'English',
      });
      setChecklist(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate checklist.');
    } finally {
      setLoadingAI(false);
    }
  };

  const copyExplanation = () => {
    navigator.clipboard.writeText(explanation);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const toggleDoc = (idx) => setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  const totalDocs = checklist?.documents?.length || 0;
  const completedDocs = Object.values(checkedDocs).filter(Boolean).length;
  const progress = totalDocs ? Math.round((completedDocs / totalDocs) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <main className="max-w-5xl w-full mx-auto px-4 md:px-6 py-10 flex-1 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 text-xs font-semibold px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" /> Simple English Guide
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900">Sahayak AI Assistant</h1>
            <p className="text-sm text-slate-600">
              Pick any exam, scholarship, or certificate and get clear, jargon-free answers.
            </p>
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
                    ? 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-600/20 -translate-y-0.5'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                }`}
              >
                <Icon className={`w-5 h-5 mb-2 ${active ? 'text-white' : 'text-orange-600'}`} />
                <p className="text-sm font-semibold leading-snug">{item.name}</p>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Card */}
        <section className="bg-white p-6 md:p-7 rounded-3xl shadow-sm border border-slate-200/80 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex-1 min-w-[230px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Form / Exam Name (edit or type any form)
              </label>
              <input
                type="text"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setQuestion(activeServiceObj.sample)}
              className="inline-flex items-center gap-1.5 text-xs bg-amber-100 text-amber-900 hover:bg-amber-200 px-3.5 py-2 rounded-full font-semibold cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Try sample question
            </button>
          </div>

          {/* 1-Click Quick Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Quick ask:</span>
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  const q = `Explain ${chip.toLowerCase()} for ${service} in simple words.`;
                  setQuestion(q);
                  askAI(null, q);
                }}
                className="text-xs bg-slate-100 hover:bg-orange-50 hover:text-orange-700 border border-slate-200 hover:border-orange-200 text-slate-700 px-3 py-1.5 rounded-full font-medium transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">{error}</p>}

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
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer shadow-sm"
              >
                {loadingAI ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loadingAI ? 'Getting Answer...' : 'Explain Simply'}
              </button>
              <button
                type="button"
                onClick={fetchChecklist}
                disabled={loadingAI}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer shadow-sm"
              >
                <CheckSquare className="w-4 h-4" /> Generate Document Checklist
              </button>
            </div>
          </form>

          {/* Structured AI Response */}
          {explanation && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-600" /> AI Explanation for {service}
                </h3>
                <button
                  type="button"
                  onClick={copyExplanation}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1 rounded-full cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <FormattedAnswer text={explanation} />

              <p className="text-[11px] text-slate-500 pt-1">
                AI guidance only. Always verify final dates and rules on the official portal.
              </p>
            </div>
          )}

          {/* Structured Document Checklist */}
          {checklist && (
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Document Checklist • {checklist.service}
                </h3>
                <span className="text-xs font-bold text-emerald-700 bg-white px-3 py-1 rounded-full border border-emerald-200">
                  {completedDocs}/{totalDocs} ready ({progress}%)
                </span>
              </div>

              <div className="w-full bg-emerald-200/70 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <ul className="space-y-2 pt-1">
                {checklist.documents?.map((doc, idx) => (
                  <li
                    key={idx}
                    onClick={() => toggleDoc(idx)}
                    className={`flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      checkedDocs[idx] ? 'bg-white/70 border-emerald-300 opacity-75' : 'bg-white border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={!!checkedDocs[idx]}
                        onChange={() => {}}
                        className="mt-1 accent-emerald-600"
                      />
                      <div className="text-sm">
                        <span className={`font-semibold ${checkedDocs[idx] ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                          {doc.name}
                        </span>
                        <p className="text-xs text-slate-600 mt-0.5">{doc.whyNeeded}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                        doc.required ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {doc.required ? 'Required' : 'If Applicable'}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-slate-500">{checklist.note}</p>
            </div>
          )}
        </section>

        {/* Bottom Volunteer CTA */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-lg">
          <div>
            <p className="font-bold text-base">Still confused about a form field?</p>
            <p className="text-xs text-slate-300 mt-0.5">
              Connect with an online volunteer or book a 1-on-1 video & screen-share slot.
            </p>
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