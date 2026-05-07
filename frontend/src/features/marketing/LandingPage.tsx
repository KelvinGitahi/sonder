import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/30">
      {/* Hero Section */}
      <header className="relative overflow-hidden pt-16 pb-24 md:pt-32 md:pb-48">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute top-1/2 -right-24 w-80 h-80 bg-accent/10 rounded-full blur-[100px]" />
        </div>

        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center glass rounded-full px-6 py-3">
            <Link to="/" className="text-xl font-display font-bold tracking-tighter">SONDER</Link>
            <div className="flex items-center gap-8">
              <Link to="/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
              <Link to="/register" className="text-sm font-bold bg-white text-black px-5 py-2 rounded-full hover:bg-white/90 transition-all">Join the pool</Link>
            </div>
          </div>
        </nav>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Now accepting new souls
          </div>
          <h1 className="text-6xl md:text-8xl font-display font-extrabold tracking-tight mb-8 leading-[0.9] text-gradient">
            Depth over<br /><span className="text-primary italic font-serif font-normal">Volume</span>.
          </h1>
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12 leading-relaxed">
            Sonder is a psychometric matching engine for people tired of the swipe. 
            We use deep psychological profiling to find the few people who actually matter.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <Link to="/register" className="btn-premium w-full md:w-auto">
              Start your assessment
            </Link>
            <a href="#philosophy" className="btn-glass w-full md:w-auto">
              Our Philosophy
            </a>
          </div>
        </div>
      </header>

      {/* Philosophy Section */}
      <section id="philosophy" className="py-24 md:py-48 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-24 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-display font-bold leading-tight">
                Stop swiping.<br />Start <span className="text-accent underline decoration-2 underline-offset-8">understanding</span>.
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Most dating apps are designed to keep you on them. Sonder is designed to get you off. 
                We don't show you thousands of profiles. We show you the three people our algorithms 
                believe could fundamentally change your life.
              </p>
              <div className="grid grid-cols-2 gap-8 pt-8">
                <div>
                  <div className="text-3xl font-display font-bold text-primary mb-2">94%</div>
                  <div className="text-sm text-muted-foreground uppercase tracking-widest">Match Accuracy</div>
                </div>
                <div>
                  <div className="text-3xl font-display font-bold text-accent mb-2">3.2m</div>
                  <div className="text-sm text-muted-foreground uppercase tracking-widest">Data points analyzed</div>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000" />
              <div className="relative glass-card rounded-3xl p-8 aspect-square flex flex-col justify-center">
                <div className="space-y-6">
                  <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-display font-bold">Psychometric Integrity</h3>
                  <p className="text-muted-foreground">
                    Our assessment takes 20 minutes. It's difficult. It's deep. 
                    It's the filter that ensures every person you see is there for a reason.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Socials / Trust Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground mb-12">As discussed in</p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-30 grayscale hover:grayscale-0 transition-all">
            <span className="text-2xl font-display font-black tracking-tighter">THE TIMES</span>
            <span className="text-2xl font-display font-black tracking-tighter">WIRED</span>
            <span className="text-2xl font-display font-black tracking-tighter">VOGUE</span>
            <span className="text-2xl font-display font-black tracking-tighter">PSYCHOLOGY TODAY</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-24">
            <div className="col-span-2 space-y-6">
              <Link to="/" className="text-2xl font-display font-bold tracking-tighter">SONDER</Link>
              <p className="text-muted-foreground max-w-xs">
                Building the future of human connection through psychometric precision.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-all">
                  <span className="sr-only">Twitter</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-all">
                  <span className="sr-only">Instagram</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
              </div>
            </div>
            <div className="space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-widest">Platform</h4>
              <ul className="space-y-4 text-muted-foreground text-sm">
                <li><Link to="/register" className="hover:text-primary transition-colors">Assessment</Link></li>
                <li><Link to="/login" className="hover:text-primary transition-colors">Login</Link></li>
                <li><Link to="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div className="space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-widest">Legal</h4>
              <ul className="space-y-4 text-muted-foreground text-sm">
                <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link></li>
                <li><Link to="/terms" className="hover:text-primary transition-colors">Terms</Link></li>
                <li><Link to="/cookies" className="hover:text-primary transition-colors">Cookies</Link></li>
              </ul>
            </div>
          </div>
          <div className="flex justify-between items-center text-xs text-muted-foreground pt-8 border-t border-white/5">
            <p>© 2026 Sonder. All rights reserved.</p>
            <p>Built for depth.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
