import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, ArrowUp } from 'lucide-react';

export default function ChatbotWidget() {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const navigate = useNavigate();

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userText = input.trim();
    setInput('');

    setMessages((prev) => [
      ...prev,
      { from: 'user', text: userText },
      {
        from: 'bot',
        text: 'Sign in free to get full Gemini AI explanations in Hindi or English and a custom document checklist!',
      },
    ]);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-white border border-slate-200 shadow-xl px-4 py-2.5 rounded-full hover:shadow-2xl transition cursor-pointer"
      >
        <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
        </span>
        <span className="text-sm font-semibold text-slate-800">Sahayak AI Support</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 w-80 sm:w-96 flex flex-col items-end gap-2">
      {/* Top Floating Pill + Close Button */}
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2 bg-white border border-slate-200 shadow-md px-3 py-1.5 rounded-full">
          <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          </span>
          <span className="text-xs font-semibold text-slate-800">Sahayak AI Support</span>
        </div>

        <button
          onClick={() => setOpen(false)}
          className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
          aria-label="Close chat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main White Card */}
      <div className="w-full bg-white rounded-3xl shadow-2xl border border-slate-200 p-4 space-y-3">
        <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
          <div className="bg-slate-100 rounded-2xl p-4 text-sm text-slate-800 space-y-2 leading-relaxed">
            <p className="font-medium">
              Welcome to <span className="underline decoration-slate-400">Sahayak AI</span>!
            </p>
            <p className="text-slate-600">
              Get form help in simple Hindi or English, or talk with a live volunteer.
            </p>
          </div>

          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-2xl px-3.5 py-2.5 text-sm ${
                m.from === 'user'
                  ? 'bg-slate-900 text-white ml-8'
                  : 'bg-slate-100 text-slate-800 mr-6'
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>

        {/* Action Pill Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => navigate('/auth')}
            className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2 rounded-full transition cursor-pointer"
          >
            Try AI Free
          </button>
          <button
            onClick={() => navigate('/auth')}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-full transition cursor-pointer"
          >
            Talk to Volunteer!
          </button>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="flex items-center gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 text-sm text-slate-800 placeholder-slate-400 focus:outline-none px-2 py-1.5"
          />
          <button
            type="submit"
            className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-900 hover:text-white text-slate-700 flex items-center justify-center transition cursor-pointer"
            aria-label="Send message"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}