import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckSquare, Video, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

export default function LandingPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const targetPath = user ? (user.role === 'volunteer' ? '/volunteer' : '/student') : '/auth';

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8] text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50 py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 px-3.5 py-1.5 rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" /> AI Guidance + Live Human Support
            </span>

            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-slate-900">
              Understand Official Forms in{' '}
              <span className="text-orange-600">Simple Hindi & English</span>
            </h1>

            <p className="text-base md:text-lg text-slate-600 leading-relaxed">
              No more confusion over scholarship, income, or admission forms. Ask Gemini AI for clear explanations, build your document checklist, and connect with a volunteer over live video.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => navigate(targetPath)}
                className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-3.5 rounded-full text-sm shadow-lg shadow-orange-600/20 transition cursor-pointer"
              >
                {user
                  ? user.role === 'volunteer'
                    ? 'Open Volunteer Desk'
                    : 'Open AI Assistant'
                  : 'Start as Student'}
                <ArrowRight className="w-4 h-4" />
              </button>

              {user?.role !== 'volunteer' && (
                <button
                  onClick={() => navigate('/services')}
                  className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold px-6 py-3.5 rounded-full text-sm transition cursor-pointer"
                >
                  Explore Services
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <img
              src="/hero-sahayak.jpg"
              alt="Student and volunteer reviewing an online form with Sahayak AI"
              className="w-full rounded-3xl shadow-xl border border-amber-100 object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section className="max-w-6xl mx-auto px-6 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900">How Sahayak AI Works</h2>
          <p className="text-slate-600 mt-2 text-sm md:text-base">
            Three simple steps from confusion to a complete, ready-to-submit application.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">1. Ask AI in Your Language</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Type any form field or term and get a jargon-free answer in simple Hindi or English.
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">2. Check Off Documents</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Generate a tailored checklist for scholarships, certificates, or admissions so nothing is missed.
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
              <Video className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">3. Live Volunteer Call</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Need personal help? Join a live WebRTC video call where a volunteer shares their screen to guide you.
            </p>
          </div>
        </div>
      </section>

      <Footer />
      <ChatbotWidget />
    </div>
  );
}