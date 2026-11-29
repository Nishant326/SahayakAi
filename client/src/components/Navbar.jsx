import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const dashboardPath = user?.role === "volunteer" ? "/volunteer" : "/student";

  const handleLogout = () => {
    localStorage.clear();
    setOpen(false);
    navigate("/");
  };

  const links =
    user?.role === "volunteer"
      ? [
          { label: "Home", to: "/" },
          { label: "Help Requests", to: "/volunteer" },
          { label: "About", to: "/about" },
        ]
      : [
          { label: "Home", to: "/" },
          { label: "Gov Forms", to: "/forms" },
          { label: "AI Assistant", to: "/ai-assistant" },
          { label: "Volunteers", to: "/volunteers" },
          { label: "Services", to: "/services" },
          { label: "About", to: "/about" },
        ];
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-bold text-xl text-slate-900"
        >
          <span className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center text-sm font-extrabold">
            S
          </span>
          Sahayak AI
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`transition ${
                pathname === l.to
                  ? "text-orange-600 font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <button
                onClick={() => navigate(dashboardPath)}
                className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-4 py-2 rounded-full transition cursor-pointer shadow-sm"
              >
                Go to Dashboard ({user.name})
              </button>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-slate-600 hover:text-red-600 px-2 py-2 cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate("/auth")}
                className="text-sm font-medium text-slate-700 hover:text-slate-900 px-3 py-2 cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate("/auth")}
                className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold px-4 py-2 rounded-full transition cursor-pointer shadow-sm"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 text-slate-700 cursor-pointer"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-slate-200 px-6 py-4 space-y-3">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block text-sm font-medium text-slate-700"
            >
              {l.label}
            </Link>
          ))}

          {user ? (
            <div className="space-y-2 pt-1">
              <button
                onClick={() => {
                  setOpen(false);
                  navigate(dashboardPath);
                }}
                className="w-full bg-orange-600 text-white text-sm font-semibold py-2.5 rounded-full cursor-pointer"
              >
                Go to Dashboard ({user.name})
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-sm font-medium text-red-600 py-2 cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setOpen(false);
                navigate("/auth");
              }}
              className="w-full bg-orange-600 text-white text-sm font-semibold py-2.5 rounded-full cursor-pointer"
            >
              Get Started
            </button>
          )}
        </div>
      )}
    </header>
  );
}
