import { useEffect, useRef, useState } from 'react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

import {
  Sparkles,
  ShieldCheck,
  Users,
  HeartHandshake
} from 'lucide-react';

import FeatureCard from '../components/FeatureCard';

// Scroll Reveal Animation Component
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

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8]">

      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-16 flex-1 w-full">

        {/* About Introduction */}
        <section className="max-w-4xl mx-auto mb-16">

          <span className="text-orange-600 font-bold text-sm uppercase tracking-widest">
            About Us
          </span>

          <h1 className="text-4xl md:text-5xl font-extrabold
            tracking-tight text-slate-900 mt-4">

            About Sahayak <span className="text-orange-600">AI</span>

          </h1>

          <p className="text-slate-600 leading-relaxed mt-6 text-lg">
            Many students and citizens struggle with official forms
            written in formal English. Small misunderstandings can
            delay scholarships or certificates. Sahayak AI bridges
            that gap by pairing simple AI explanations with real
            human volunteers.
          </p>

        </section>


        {/* Why Choose Sahayak AI */}
        <section className="py-12 w-full">

          <div className="text-center mb-12">

            <span className="text-orange-600 font-bold text-sm uppercase tracking-widest">
              Why Sahayak AI
            </span>

            <h2 className="text-3xl md:text-4xl font-extrabold
              tracking-tight text-slate-900 mt-3">

              Making Every Step{' '}
              <span className="text-orange-600">Simpler</span>

            </h2>

            <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
              Technology and human support working together to make
              official processes easier for everyone.
            </p>

          </div>


          {/* Animated Feature Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

            <ScrollReveal delay={0}>
              <FeatureCard
                number="01"
                icon={Sparkles}
                title="AI Guidance"
                description="Understand complex forms through simple explanations."
              />
            </ScrollReveal>


            <ScrollReveal delay={180}>
              <FeatureCard
                number="02"
                icon={Users}
                title="Human Support"
                description="Get guidance from volunteers whenever needed."
                accent="blue"
              />
            </ScrollReveal>


            <ScrollReveal delay={360}>
              <FeatureCard
                number="03"
                icon={ShieldCheck}
                title="Privacy First"
                description="Designed with responsible AI and privacy in mind."
                accent="green"
              />
            </ScrollReveal>


            <ScrollReveal delay={540}>
              <FeatureCard
                number="04"
                icon={HeartHandshake}
                title="Accessibility"
                description="Making official processes easier to understand."
              />
            </ScrollReveal>

          </div>

        </section>


        {/* Responsible AI & Privacy */}
        <ScrollReveal delay={100}>

          <section className="max-w-4xl mx-auto mt-12">

            <div className="bg-amber-50 border border-amber-200
              rounded-3xl p-8 space-y-4 shadow-sm">

              <h2 className="text-2xl font-extrabold text-slate-900">
                Responsible AI & Privacy
              </h2>

              <ul className="list-disc pl-5 text-sm text-slate-700
                space-y-3 leading-relaxed">

                <li>
                  AI explains form fields and suggests checklists—it
                  does not submit forms or give legal advice.
                </li>

                <li>
                  We do not store sensitive identity documents like
                  Aadhaar numbers or bank details.
                </li>

                <li>
                  Always double-check official government or college
                  portal instructions before final submission.
                </li>

              </ul>

            </div>

          </section>

        </ScrollReveal>

      </main>

      <Footer />

      <ChatbotWidget />

    </div>
  );
}