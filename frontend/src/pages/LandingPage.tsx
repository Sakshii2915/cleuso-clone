import { Link } from "react-router-dom";

export const LandingPage = () => {
  return (
    <div className="landing-root">
      <header className="landing-header">
        <div className="landing-logo">
          <span className="logo-dot" />
          <span className="logo-text">Clueso Clone</span>
        </div>
        <nav className="landing-nav">
          <a href="#how-it-works" className="landing-link">
            How it works
          </a>
          <a href="#features" className="landing-link">
            Features
          </a>
          <a href="#workflows" className="landing-link">
            Workflows
          </a>
          <Link to="/onboarding" className="landing-cta-small">
            Launch app
          </Link>
        </nav>
      </header>

      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <p className="eyebrow">Product walkthroughs · Feedback · AI docs</p>
            <h1>
              Turn messy product sessions
              <br />
              into polished guides and insights.
            </h1>
            <p className="hero-subtitle">
              Capture feedback from your browser, turn recordings into scripts, and generate
              step‑by‑step docs in minutes instead of days.
            </p>
            <div className="hero-actions">
              <Link to="/onboarding" className="primary-btn hero-primary">
                Start free workspace
              </Link>
              <a href="#how-it-works" className="ghost-btn">
                Watch the flow
              </a>
            </div>
            <p className="hero-footer-text">
              No credit card required · Built as a Clueso.io style demo
            </p>
          </div>
          <div className="landing-hero-preview">
            <div className="hero-window">
              <div className="hero-window-header">
                <span className="window-dot red" />
                <span className="window-dot amber" />
                <span className="window-dot green" />
                <span className="hero-window-title">Dashboard · Recordings & insights</span>
              </div>
              <div className="hero-window-body">
                <div className="hero-window-column">
                  <div className="hero-pill">Recent feedback</div>
                  <div className="hero-list-item">
                    Users get lost on the billing step
                    <span className="hero-tag">extension</span>
                  </div>
                  <div className="hero-list-item">
                    Recording: onboarding v3
                    <span className="hero-tag green">script ready</span>
                  </div>
                  <div className="hero-list-item">
                    Docs: self‑serve upgrade flow
                    <span className="hero-tag purple">guide</span>
                  </div>
                </div>
                <div className="hero-window-column">
                  <div className="hero-pill">AI summary</div>
                  <p className="hero-ai-text">
                    “Across 18 feedback items, most users struggle with pricing clarity and
                    workspace setup. Fixing these flows could remove ~40% of current friction.”
                  </p>
                  <ul className="hero-ai-themes">
                    <li>
                      <span>Pricing confusion</span>
                      <span>×7</span>
                    </li>
                    <li>
                      <span>Onboarding friction</span>
                      <span>×5</span>
                    </li>
                    <li>
                      <span>Recording bugs</span>
                      <span>×3</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="landing-section">
          <h2>How it works</h2>
          <div className="steps-grid">
            <div className="step-card">
              <span className="step-number">1</span>
              <h3>Capture from the tools you already use</h3>
              <p>
                Use the browser extension or quick notes in the app to capture product feedback
                and rough walkthroughs as you work.
              </p>
            </div>
            <div className="step-card">
              <span className="step-number">2</span>
              <h3>Let AI write the script and outline</h3>
              <p>
                Turn recordings into clean scripts and AI‑generated outlines tailored for
                changelogs, help docs, or internal runbooks.
              </p>
            </div>
            <div className="step-card">
              <span className="step-number">3</span>
              <h3>Publish step‑by‑step docs</h3>
              <p>
                Generate structured guides with clear steps your team and customers can follow,
                and keep them in sync with product changes.
              </p>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section">
          <h2>Everything in one product hub</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Unified dashboard</h3>
              <p>
                See feedback, recordings, and AI insights in one place so you can decide what to
                polish next.
              </p>
            </div>
            <div className="feature-card">
              <h3>Extension capture</h3>
              <p>
                Add context from any URL, right from your browser, and send it directly into the
                correct project.
              </p>
            </div>
            <div className="feature-card">
              <h3>AI summaries & themes</h3>
              <p>
                Automatically group feedback into themes like “onboarding” or “pricing” so you
                can prioritize with confidence.
              </p>
            </div>
            <div className="feature-card">
              <h3>Scripts & guides</h3>
              <p>
                Move from recording to shareable documentation without opening a doc editor or
                presentation tool.
              </p>
            </div>
          </div>
        </section>

        <section id="workflows" className="landing-section landing-section-muted">
          <h2>Built for product, success and enablement teams</h2>
          <div className="workflows-grid">
            <div className="workflow-card">
              <h3>Product walkthroughs</h3>
              <p>
                Turn every release into a clear, repeatable walkthrough that PMs, designers and
                engineers can share with stakeholders.
              </p>
            </div>
            <div className="workflow-card">
              <h3>Customer education</h3>
              <p>
                Give support and success teams a single place to find up‑to‑date guides they can
                send to customers.
              </p>
            </div>
            <div className="workflow-card">
              <h3>Internal enablement</h3>
              <p>
                Onboard new teammates faster with self‑serve tours of the product and its key
                workflows.
              </p>
            </div>
          </div>
        </section>

        <section className="landing-section landing-cta-section">
          <div className="landing-cta-inner">
            <div>
              <h2>Ready to try the live workspace?</h2>
              <p className="hero-subtitle">
                This clone ships with a full app behind the scenes. Create a workspace and see
                the dashboard, AI insights, and recordings in action.
              </p>
            </div>
            <Link to="/onboarding" className="primary-btn hero-primary">
              Open the app
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};


