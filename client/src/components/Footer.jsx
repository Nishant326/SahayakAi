import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2 font-bold text-lg text-white">
            <span className="w-7 h-7 rounded-md bg-amber-400 text-slate-900 flex items-center justify-center text-xs font-extrabold">
              S
            </span>
            Sahayak AI
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Your digital assistance partner—combining Gemini AI Hindi/English explanations with live volunteer video guidance.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Pages</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/services" className="hover:text-white">Services</Link></li>
            <li><Link to="/about" className="hover:text-white">About & Safety</Link></li>
            <li><Link to="/auth" className="hover:text-white">Login / Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-3">Popular Forms</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>Post-Matric Scholarship</li>
            <li>Income Certificate</li>
            <li>Domicile Certificate</li>
            <li>College Admission</li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} Sahayak AI. Built for students & citizens.</p>
        <p>AI guidance only—always verify official scheme requirements before submitting.</p>
      </div>
    </footer>
  );
}