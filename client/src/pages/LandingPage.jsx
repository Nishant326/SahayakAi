import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckSquare,
  Video,
  ArrowRight,
  Languages,
  ShieldCheck,
  Users
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

export default function LandingPage() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const targetPath = user
    ? (user.role === 'volunteer' ? '/volunteer' : '/student')
    : '/auth';

  const steps = [
    {
      number: '01',
      title: 'Ask AI in Your Language',
      description:
        'Type any form field or term and get a jargon-free answer in simple Hindi or English.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=85',
      icon: Sparkles,
      color: 'blue',
      alt: 'Student using a laptop for AI assistance'
    },
    {
      number: '02',
      title: 'Check Off Documents',
      description:
        'Generate a tailored checklist for scholarships, certificates, or admissions so nothing is missed.',
      image:
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&q=85',
      icon: CheckSquare,
      color: 'emerald',
      alt: 'Documents and checklist being reviewed'
    },
  
      {
         number: '03',
         title: 'Live Volunteer Call',
         description:
                 'Need personal help? Join a live WebRTC video call where a volunteer shares their screen to guide you.',
        image:
    'https://images.unsplash.com/photo-1590650153855-d9e808231d41?w=900&q=85',
        icon: Video,
        color: 'orange',
        alt: 'Person receiving online guidance through a video call'
      }
    
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8] text-slate-900 overflow-hidden">

      <Navbar />

      {/* HERO SECTION */}
      <section className="hero-motion relative bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50 py-20 md:py-28">

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center relative z-10">

          <div className="hero-content space-y-7">
 <Sparkles className="w-4 h-4 text-orange-600 animate-pulse" />
            <div className="guidance-badge inline-flex items-center gap-3 px-4 py-3 rounded-2xl">

  <div className="guidance-icon">
    <Sparkles className="w-5 h-5 text-orange-600" />
  </div>

  <div className="flex flex-col gap-0.5">
    <span className="text-[10px] font-extrabold tracking-[0.18em] text-orange-700 uppercase">
      Introducing Sahayak AI
    </span>

    <span className="text-xs md:text-sm font-bold text-slate-800 tracking-tight">
      AI Guidance <span className="text-orange-600">+</span> Live Human Support
    </span>
  </div>

  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-1"></span>

</div>
            <h1 className="hero-heading text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] text-slate-900">
              Understand Official Forms in{' '}
              <span className="animated-title text-orange-600">
                Simple Hindi & English.
              </span>
            </h1>

            <p className="text-base md:text-lg text-slate-600 leading-8 max-w-xl font-medium">
              No more confusion over scholarship, income, or admission forms.
              Ask Gemini AI for clear explanations, build your document
              checklist, and connect with a volunteer over live video.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">

              <button
                onClick={() => navigate(targetPath)}
                className="primary-btn flex items-center gap-3 bg-orange-600 hover:bg-orange-700 text-white font-bold px-7 py-4 rounded-full text-sm shadow-lg shadow-orange-600/20 transition-all duration-300 cursor-pointer"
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
                  className="secondary-btn bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold px-7 py-4 rounded-full text-sm transition-all duration-300 cursor-pointer"
                >
                  Explore Services
                </button>
              )}

            </div>

            {/* TRUST POINTS */}
            <div className="flex flex-wrap gap-x-6 gap-y-3 pt-5 text-sm text-slate-600">

              <span className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-orange-600" />
                Hindi + English
              </span>

              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-600" />
                Responsible AI
              </span>

              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-600" />
                Human Support
              </span>

            </div>

          </div>

          {/* HERO IMAGE */}
          <div className="hero-image-wrap relative">

            <div className="absolute -inset-5 bg-amber-200/30 blur-3xl rounded-full"></div>

            <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=90"
            alt="Students collaborating and receiving guidance"
            className="hero-main-image relative w-full aspect-[5/4] rounded-3xl shadow-xl border border-amber-100 object-cover"
/>

            <div className="floating-note absolute -bottom-5 -left-4 md:-left-8 bg-white p-4 rounded-2xl shadow-xl border border-amber-100 flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-orange-600" />
              </div>

              <div>
                <p className="font-bold text-sm text-slate-900">
                  AI-powered guidance
                </p>
                <p className="text-xs text-slate-500">
                  Every step made simpler
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>


      {/* HOW IT WORKS */}
      <section className="max-w-6xl mx-auto px-6 py-24 w-full">

        <div className="text-center max-w-2xl mx-auto mb-16">

          <span className="text-orange-600 text-xs md:text-sm font-extrabold tracking-[0.2em] uppercase">
            Simple Process
          </span>

          <h2 className="section-heading text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 mt-4 tracking-tight">
            How Sahayak AI Works
          </h2>

          <p className="text-slate-600 mt-5 text-base md:text-lg leading-7">
            Three simple steps from confusion to a complete,
            ready-to-submit application.
          </p>

        </div>


        {/* PROCESS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className={`process-card process-${step.color} group bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm`}
                style={{ animationDelay: `${index * 150}ms` }}
              >

                {/* IMAGE AREA */}
                {step.image ? (
                  <div className="process-image-wrap relative h-52 overflow-hidden">

                    <img
                      src={step.image}
                      alt={step.alt}
                      loading="lazy"
                      className="process-image w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 to-transparent"></div>

                    <span className="absolute top-4 left-4 bg-white/95 text-slate-900 px-3 py-1.5 rounded-full text-xs font-extrabold tracking-wider shadow">
                      STEP {step.number}
                    </span>

                  </div>
                ) : (
                  <div className="h-52 bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center relative overflow-hidden">

                    <div className="absolute w-40 h-40 bg-orange-200/40 blur-3xl rounded-full"></div>

                    <div className="relative w-24 h-24 bg-white rounded-3xl shadow-lg flex items-center justify-center">
                      <Video className="w-12 h-12 text-orange-600" />
                    </div>

                    <span className="absolute top-4 left-4 bg-white text-slate-900 px-3 py-1.5 rounded-full text-xs font-extrabold tracking-wider shadow">
                      STEP {step.number}
                    </span>

                  </div>
                )}

                {/* CARD CONTENT */}
                <div className="p-7">

                  <div className={`step-icon step-icon-${step.color} w-12 h-12 rounded-2xl flex items-center justify-center mb-5`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-xl font-extrabold tracking-tight text-slate-900 leading-snug">
                    {step.title}
                  </h3>

                  <p className="text-sm md:text-base text-slate-600 mt-3 leading-7">
                    {step.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-bold text-orange-600 group-hover:gap-3 transition-all duration-300">
                    <span>Explore Sahayak AI</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>

                </div>

              </div>
            );
          })}

        </div>

      </section>

      <Footer />

      <ChatbotWidget />

    </div>
  );
}