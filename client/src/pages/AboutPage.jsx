import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8]">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-16 flex-1 space-y-6">
        <h1 className="text-3xl font-bold text-slate-900">About Sahayak AI</h1>
        <p className="text-slate-600 leading-relaxed">
          Many students and citizens struggle with official forms written in formal English. Small misunderstandings can delay scholarships or certificates. Sahayak AI bridges that gap by pairing simple AI explanations with real human volunteers.
        </p>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-2">
          <h2 className="font-bold text-slate-900">Responsible AI & Privacy</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            <li>AI explains form fields and suggests checklists—it does not submit forms or give legal advice.</li>
            <li>We do not store sensitive identity documents like Aadhaar numbers or bank details.</li>
            <li>Always double-check official government or college portal instructions before final submission.</li>
          </ul>
        </div>
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}