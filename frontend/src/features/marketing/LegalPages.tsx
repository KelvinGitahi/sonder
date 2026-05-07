import { Link } from "react-router-dom";

function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background py-24">
      <div className="max-w-3xl mx-auto px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-12">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to home
        </Link>
        <h1 className="text-4xl font-display font-bold mb-12">{title}</h1>
        <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy Policy">
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">1. Data Collection</h2>
        <p>
          At Sonder, your privacy is fundamental to our mission of deep human connection. 
          We collect psychometric data, personality traits, and personal values to facilitate 
          meaningful matches. This data is encrypted and never sold to third parties.
        </p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">2. Psychological Safety</h2>
        <p>
          Our assessment results are stored with bank-grade encryption. Your detailed 
          psychometric breakdown is only shared with highly compatible matches after 
          mutual consent (the "Reveal" process).
        </p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">3. Your Rights</h2>
        <p>
          You have the right to request a full export of your psychometric profile and to 
          permanently delete your account and all associated data at any time.
        </p>
      </section>
    </LegalLayout>
  );
}

export function TermsOfService() {
  return (
    <LegalLayout title="Terms of Service">
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">1. The Sonder Guarantee</h2>
        <p>
          We promise depth over volume. By using Sonder, you agree to engage in the 
          platform with intentionality. Low-effort interaction may result in account 
          suspension to preserve the quality of the match pool.
        </p>
      </section>
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">2. Subscription & Payments</h2>
        <p>
          Sonder requires a one-time lifetime access fee. This ensures that every member 
          is invested in the process and eliminates the "disposable" nature of swiping.
        </p>
      </section>
    </LegalLayout>
  );
}
