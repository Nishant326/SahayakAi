import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

import {
  Sparkles,
  CheckSquare,
  Globe,
  Video,
  GraduationCap,
  Briefcase,
  FileText,
  Building2,
  ArrowRight,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';


// Scroll Reveal Animation
function ScrollReveal({ children, delay = 0 }) {
  const cardRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = cardRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      style={{
        transitionDelay: visible ? `${delay}ms` : '0ms',
      }}
      className={`
        transition-all duration-700 ease-out
        motion-reduce:transition-none
        ${
          visible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-12'
        }
      `}
    >
      {children}
    </div>
  );
}


// Main Platform Services
const PLATFORM_SERVICES = [
  {
    title: 'AI Form Explainer',
    desc: 'Understand confusing government form fields like OTR, EWS, Bonafide and Domicile in simple Hindi and English.',
    icon: Sparkles,
    to: '/ai-assistant',
  },
  {
    title: 'Smart Document Checklist',
    desc: 'Prepare the right documents for applications, scholarships, examinations and certificates.',
    icon: CheckSquare,
    to: '/ai-assistant',
  },
  {
    title: 'Govt Exams & Scholarship Portal',
    desc: 'Discover official examination, admission and scholarship portals, all in one place.',
    icon: Globe,
    to: '/forms',
  },
  {
    title: '1-on-1 Live Volunteer Help',
    desc: 'Connect with volunteers for personal guidance through live video, audio and screen sharing.',
    icon: Video,
    to: '/volunteers',
  },
];


// Supported Categories
const SUPPORTED_CATEGORIES = [
  {
    name: 'Govt Jobs & Exams',
    examples: 'SSC CGL, CHSL, GD, Police & State Exams',
    icon: Briefcase,
  },
  {
    name: 'Entrance & Admissions',
    examples: 'JEE Main, NTA Exams & College Admissions',
    icon: Building2,
  },
  {
    name: 'Scholarships',
    examples: 'NSP OTR, Post-Matric & Merit Schemes',
    icon: GraduationCap,
  },
  {
    name: 'Citizen Certificates',
    examples: 'Income, Domicile & Caste Certificates',
    icon: FileText,
  },
];


// Service Card Component
function ServiceCard({ service, navigate }) {
  const Icon = service.icon;

  return (
    <article className="group relative overflow-hidden flex flex-col items-start
      min-h-[225px] p-6 md:p-7
      rounded-2xl border border-orange-400
      bg-gradient-to-br from-orange-500 via-orange-500 to-orange-600
      shadow-md shadow-orange-200/40
      transition-all duration-300
      hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-300/40">

      {/* Decorative Circle */}
      <div className="absolute -right-14 -bottom-16 w-44 h-44
        rounded-full bg-white/10
        transition-transform duration-500
        group-hover:scale-125" />

      {/* Icon */}
      <div className="relative z-10 flex items-center justify-center
        w-12 h-12 rounded-xl mb-5
        bg-white text-orange-600
        transition-transform duration-300
        group-hover:scale-110">

        <Icon size={24} strokeWidth={2} />

      </div>

      {/* Title */}
      <h2 className="relative z-10 text-lg md:text-xl
        font-bold tracking-tight mb-2 text-white">

        {service.title}

      </h2>

      {/* Description */}
      <p className="relative z-10 text-sm leading-relaxed
        max-w-md mb-5 text-orange-50">

        {service.desc}

      </p>

      {/* Learn More */}
      <button
        onClick={() => navigate(service.to)}
        className="relative z-10 mt-auto inline-flex items-center
          gap-2 text-sm font-semibold text-white
          hover:text-orange-100 hover:gap-3
          transition-all duration-200 cursor-pointer">

        Learn more
        <ArrowRight size={17} />

      </button>

    </article>
  );
}


// Services Page
export default function ServicesPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col
      bg-gradient-to-br from-slate-100 via-orange-50 to-orange-100">

      <Navbar />

      <main className="flex-1 w-full">

        {/* Services Section */}
        <section className="max-w-6xl mx-auto
          px-5 md:px-8 py-14 md:py-20">

          {/* Heading */}
          <div className="text-center max-w-2xl
            mx-auto mb-10 space-y-3">

            <span className="inline-flex items-center gap-2
              text-orange-700 bg-orange-100
              px-4 py-2 rounded-full
              text-xs font-bold uppercase tracking-wider">

              <Sparkles size={14} />
              Everything We Offer

            </span>

            <h1 className="text-3xl md:text-4xl
              font-extrabold text-slate-900 tracking-tight">

              Services Offered by{' '}
              <span className="text-orange-600">
                Sahayak AI
              </span>

            </h1>

            <p className="text-sm md:text-base
              text-slate-600 leading-relaxed">

              From understanding official forms to getting
              personal assistance, everything you need in one place.

            </p>

          </div>


          {/* Animated 2 x 2 Service Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {PLATFORM_SERVICES.map((service, index) => (

              <ScrollReveal
                key={service.title}
                delay={index * 180}
              >

                <ServiceCard
                  service={service}
                  navigate={navigate}
                />

              </ScrollReveal>

            ))}

          </div>

        </section>


        {/* Supported Categories */}
        <section className="max-w-6xl mx-auto
          px-5 md:px-8 pb-16">

          <div className="flex flex-wrap items-center
            justify-between gap-4 mb-7">

            <div>

              <h2 className="text-2xl font-bold text-slate-900">
                Forms & Categories We Cover
              </h2>

              <p className="text-sm text-slate-600 mt-2">
                Explore examinations, scholarships and
                government application portals.
              </p>

            </div>

            <button
              onClick={() => navigate('/forms')}
              className="bg-slate-900 hover:bg-orange-600
                text-white text-sm font-semibold
                px-5 py-3 rounded-full
                transition-colors duration-300 cursor-pointer">

              Open All Apply Links

            </button>

          </div>


          {/* Animated Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2
            lg:grid-cols-4 gap-4">

            {SUPPORTED_CATEGORIES.map((cat, index) => {

              const Icon = cat.icon;

              return (

                <ScrollReveal
                  key={cat.name}
                  delay={index * 180}
                >

                  <button
                    onClick={() => navigate('/forms')}
                    className="w-full h-full text-left bg-white
                      border border-slate-200
                      rounded-2xl p-5
                      hover:border-orange-300
                      hover:-translate-y-1
                      hover:shadow-md
                      transition-all duration-300
                      cursor-pointer">

                    {/* Icon */}
                    <div className="w-10 h-10 rounded-xl
                      bg-orange-50 text-orange-600
                      flex items-center justify-center mb-4">

                      <Icon size={21} />

                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-slate-900
                      text-sm mb-2">

                      {cat.name}

                    </h3>

                    {/* Description */}
                    <p className="text-xs text-slate-500
                      leading-relaxed">

                      {cat.examples}

                    </p>

                  </button>

                </ScrollReveal>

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