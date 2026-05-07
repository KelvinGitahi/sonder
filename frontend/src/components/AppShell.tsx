import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";

const navLinks = [
  { to: "/matches", label: "Matches" },
  { to: "/chat", label: "Messages" },
  { to: "/settings", label: "Settings" },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/30">
      <header className="fixed top-6 left-0 right-0 z-50 px-6">
        <div className="mx-auto max-w-5xl glass rounded-full h-14 flex items-center justify-between px-6 shadow-2xl shadow-black/50">
          <Link to="/matches" className="font-display font-black text-xl tracking-tighter hover:text-primary transition-colors">
            SONDER
          </Link>

          <nav className="flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-300 ${
                  pathname.startsWith(to)
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {label}
              </Link>
            ))}
            
            <div className="h-4 w-[1px] bg-white/10 mx-2" />

            <div className="flex items-center gap-2 pl-2">
              <Link
                to="/profile/edit"
                className={`w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-[10px] font-black transition-all ${
                  pathname.startsWith("/profile") ? "bg-accent text-accent-foreground border-accent" : "bg-white/5 hover:bg-white/10"
                }`}
              >
                {user?.display_name?.charAt(0).toUpperCase() || "?"}
              </Link>
              
              {user?.is_admin && (
                <Link
                  to="/admin"
                  className={`px-3 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-black transition-all ${
                    pathname.startsWith("/admin") ? "bg-red-500/20 text-red-400 border border-red-500/30" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Admin
                </Link>
              )}
              
              <button
                onClick={logout}
                className="p-2 text-muted-foreground hover:text-red-400 transition-colors"
                title="Sign out"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1 pt-28 pb-12">
        <div className="mx-auto w-full max-w-5xl px-6">
          <Outlet />
        </div>
      </main>
      
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-muted-foreground font-medium uppercase tracking-widest">
          <div className="flex gap-8">
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
            <a href="#" className="hover:text-primary transition-colors">Support</a>
          </div>
          <p>© 2026 Sonder. Built for depth.</p>
        </div>
      </footer>
    </div>
  );
}
