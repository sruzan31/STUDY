import { PageShell } from '../components/Layout.jsx';

export function PrivacyPage() {
  return (
    <PageShell>
      <section className="sl-section">
        <div className="sl-container" style={{ maxWidth: 820 }}>
          <span className="sl-eyebrow">Draft Policy · Requires Legal Review Before Publication</span>
          <h1>Privacy Policy</h1>
          <p style={{ marginTop: 16 }}>
            STUDY LIFE collects only the account, profile, and workspace information you explicitly submit when registering or using authenticated workspace features. Public company, founder, and investor records are sourced from official websites and open-licensed media.
          </p>
          <p style={{ marginTop: 14 }}>
            Private workspace notes, saved items, and uploaded documents are protected by Supabase Row Level Security (RLS) when a live backend is configured. In preview mode without a live backend, draft workspace items remain stored locally in your browser.
          </p>
        </div>
      </section>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell>
      <section className="sl-section">
        <div className="sl-container" style={{ maxWidth: 820 }}>
          <span className="sl-eyebrow">Draft Terms · Requires Legal Review Before Publication</span>
          <h1>Terms & Conditions</h1>
          <p style={{ marginTop: 16 }}>
            STUDY LIFE is an informational and ecosystem-discovery platform. Listing an investor, grant, accelerator, or service provider does not constitute financial advice, investment commitment, government endorsement, or regulated transaction intermediation.
          </p>
          <p style={{ marginTop: 14 }}>
            Users are responsible for verifying external application deadlines, eligibility criteria, and legal requirements directly on the respective official organisation portals.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
