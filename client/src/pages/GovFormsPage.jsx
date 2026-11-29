import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ExternalLink, Sparkles, Video, Calendar, Award } from 'lucide-react';
import api from '../api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';

const CATEGORIES = [
  { id: 'all', label: 'All Forms' },
  { id: 'govt-exam', label: 'Govt Jobs & Exams' },
  { id: 'admission', label: 'Admissions & Entrance' },
  { id: 'scholarship', label: 'Scholarships' },
  { id: 'certificate', label: 'Certificates' },
];

export default function GovFormsPage() {
  const navigate = useNavigate();
  const [forms, setForms] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/forms', { params: { category, q: search } })
      .then(({ data }) => setForms(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-amber-50/90 via-[#FFFDF8] to-sky-50">
      <Navbar />

      <main className="max-w-6xl w-full mx-auto px-6 py-12 flex-1 space-y-8">
        {/* Header & Search */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Govt Exams, Scholarships & Apply Links
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Direct official portal links—paired with instant Gemini AI help and live volunteers.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search SSC, JEE Main, NSP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
                category === c.id
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-300'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Forms List */}
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading official form listings...
          </div>
        ) : forms.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            No matching forms found. Try clearing your search or switching tabs.
          </div>
        ) : (
          <div className="space-y-4">
            {forms.map((f) => (
              <div
                key={f._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-orange-300 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {f.isNew && (
                      <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        New
                      </span>
                    )}
                    <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize">
                      {f.category.replace('-', ' ')}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{f.department}</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{f.title}</h2>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-orange-600" /> {f.eligibility}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> {f.lastDate}
                    </span>
                  </div>
                </div>

                {/* 3 Connected Actions */}
                <div className="flex flex-wrap gap-2 shrink-0">
                  <a
                    href={f.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-full transition"
                  >
                    Apply Official <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => navigate(`/ai-assistant?form=${encodeURIComponent(f.title)}`)}
                    className="inline-flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2.5 rounded-full transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Ask AI
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/volunteers')}
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-full transition cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" /> Volunteer Help
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-slate-500 text-center pt-2">
          Always verify final eligibility and deadlines directly on the official government portal before applying.
        </p>
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  );
}