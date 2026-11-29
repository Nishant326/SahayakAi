import { useNavigate } from 'react-router-dom';
import {
  Sparkles, CheckSquare, Globe, Video,
  GraduationCap, Briefcase, FileText, Building2, ArrowRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

const PLATFORM_SERVICES = [
  {
    title: 'AI Form Explainer (Hindi & English)',
    desc: 'Paste any confusing field or official term—like OTR, EWS, Bonafide, or Domicile—and get a clear explanation in simple Hindi or English.',
    icon: Sparkles,
    cta: 'Open AI Assistant',
    to: '/ai-assistant',
    color: 'text-orange-600 bg-orange-50',
  },
  {
    title: 'Smart Document Checklist',
    desc: 'Generate a tailored list of required documents for any exam, scholarship, or certificate and check off items as you prepare.',
    icon: CheckSquare,
    cta: 'Create Checklist',
    to: '/ai-assistant',
    color: 'text-emerald-600 bg-emerald-50',
  },
  {
    title: 'Govt Exams & Scholarship Portal',
    desc: 'Browse verified official apply links for SSC, JEE Main, NTA admissions, and National Scholarship Portal (NSP) schemes in one place.',
    icon: Globe,
    cta: 'Browse Official Forms',
    to: '/forms',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    title: '1-on-1 Live Volunteer Help & Slot Booking',
    desc: 'Connect directly with an online volunteer or book a time slot for live WebRTC video, audio, and screen-sharing guidance.',
    icon: Video,
    cta: 'View Volunteers',
    to: '/volunteers',
    color: 'text-indigo-600 bg-indigo-50',
  },
];

const SUPPORTED_CATEGORIES = [
  { name: 'Govt Jobs & Exams', examples: 'SSC CGL, CHSL, GD, Police & State Exams', icon: Briefcase },
  { name: 'Entrance & Admissions', examples: 'JEE Main, NTA Exams & College Admissions', icon: Building2 },
  { name: 'Scholarships', examples: 'NSP OTR, Post-Matric & Merit Schemes', icon: GraduationCap },
  { name: 'Citizen Certificates', examples: 'Income, Domicile & Caste Certificates', icon: FileText },
];

export default function ServicesPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <main className="max-w-6xl w-full mx-auto px-6 py-14 flex-1 space-y-14">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block bg-amber-100 text-amber-900 text-xs font-semibold px-3.5 py-1 rounded-full">
            Everything We Offer
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">
            Services Offered by Sahayak AI
          </h1>
          <p className="text-sm md:text-base text-slate-600">
            From understanding your first official notice to submitting with confidence—everything in one place.
          </p>
        </div>

        {/* Core Platform Services */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PLATFORM_SERVICES.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${s.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{s.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>

                <button
                  onClick={() => navigate(s.to)}
                  className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                >
                  {s.cta} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Supported Form Categories */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Forms & Categories We Cover</h2>
              <p className="text-sm text-slate-600">Scholarships, national entrance tests, and government recruitment portals.</p>
            </div>
            <button
              onClick={() => navigate('/forms')}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full cursor-pointer"
            >
              Open All Apply Links
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SUPPORTED_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.name}
                  onClick={() => navigate('/forms')}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-orange-300 transition cursor-pointer space-y-2"
                >
                  <Icon className="w-6 h-6 text-orange-600" />
                  <h3 className="font-bold text-slate-900 text-sm">{cat.name}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{cat.examples}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  );
}