import { useNavigate } from 'react-router-dom';
import { GraduationCap, FileText, Home, Building2, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

const SERVICES = [
  { title: 'Post-Matric Scholarship', desc: 'Understand bonafide, income limits, and renewal fields.', icon: GraduationCap },
  { title: 'Income Certificate', desc: 'Know which family income proofs and affidavits are needed.', icon: FileText },
  { title: 'Domicile Certificate', desc: 'Clarify residence proof requirements and verification steps.', icon: Home },
  { title: 'College Admission Form', desc: 'Get help with migration, TC, category, and fee-waiver fields.', icon: Building2 },
];

export default function ServicesPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const targetPath = user ? (user.role === 'volunteer' ? '/volunteer' : '/student') : '/auth';

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8]">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-16 flex-1 w-full">
        <h1 className="text-3xl font-bold text-slate-900">Supported Services</h1>
        <p className="text-slate-600 mt-2 mb-10">Pick any form category inside your dashboard to get AI guidance and a live volunteer.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
                <div>
                  <Icon className="w-7 h-7 text-orange-600 mb-3" />
                  <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
                  <p className="text-sm text-slate-600 mt-1">{s.desc}</p>
                </div>
                <button
                  onClick={() => navigate(targetPath)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline cursor-pointer"
                >
                  Open in Dashboard <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}