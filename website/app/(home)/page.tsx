import Image from 'next/image';
import Link from 'next/link';
import { HeroDemo } from '@/components/hero-demo';
import { PipelineDemo } from '@/components/pipeline-demo';

export const metadata = {
  alternates: { canonical: 'https://www.quirl.dev/' },
  openGraph: {
    title: 'Quirl · A well-stirred shell',
    description: 'Try a typed pipeline over four services in your browser.',
    type: 'website',
    url: 'https://www.quirl.dev/',
  },
};

function ReelDots() {
  return (
    <span className="reels" aria-hidden="true">
      <span />
      <span />
    </span>
  );
}

function CassetteReels() {
  return (
    <span className="cassette-reels" aria-hidden="true">
      <span />
      <span />
    </span>
  );
}

export default function HomePage() {
  return (
    <main className="landing-shell">
      <section className="hero">
        <div className="pill">
          <span className="dot" />
          v0.8.0 · Linux and macOS
        </div>
        <p className="kicker">A well-stirred shell</p>
        <h1 className="glitch-h1">
          <span className="line">
            Your shell, with a
          </span>
          <span className="line">
            richer vocabulary.
          </span>
        </h1>
        <p className="lede">
          Bring your Bash loops and Zsh habits. Quirl opens JSON as a table,
          so you can filter rows and sort numbers right at the prompt.
          Write your own commands and completions in Lua.
        </p>
        <div className="actions">
          <a href="#try" className="button button-primary">
            <ReelDots />
            Try a pipeline
          </a>
          <Link
            href="/docs/getting-started/installation"
            className="button button-secondary"
          >
            <ReelDots />
            Install Quirl
          </Link>
          <a
            href="https://github.com/niklas-heer/quirl"
            className="button button-secondary"
          >
            <ReelDots />
            View on GitHub
          </a>
        </div>
        <p className="hero-note">
          Available now · Homebrew and verified native release archives
        </p>
      </section>

      <PipelineDemo />

      <div className="demo-wrap" id="video">
        <div
          className="cassette demo-cassette"
          aria-label="Quirl v0.7.0 recording"
        >
          <div className="cassette-label">
            <span>Side B · Quirl v0.7.0 video</span>
            <CassetteReels />
          </div>
          <HeroDemo />
          <p id="demo-recording-context" style={{ padding: '1rem', margin: 0 }}>
            Recorded with the published macOS ARM release package for v0.7.0 from commit <code>bbfc825</code>.
            {' '}See the <a href="/quirl-demo-provenance.json">recording provenance</a>,
            {' '}<Link href="/docs/getting-started/first-session">first-session guide</Link>,
            {' '}and <Link href="/docs/research/benchmarks/release-v0.7.0">release measurements</Link>.
          </p>
        </div>
      </div>

      <section aria-labelledby="principles-title">
        <p className="section-label">One coherent system</p>
        <div className="section-heading">
          <h2 id="principles-title">
            Familiar at the prompt. Explicit underneath.
          </h2>
          <p>
            Quirl gives command bytes, structured values, and extension code
            distinct boundaries—then makes moving between them deliberate.
          </p>
        </div>
        <div className="feature-grid">
          <article className="cassette">
            <div className="cassette-label">
              <span>01</span>
              <CassetteReels />
            </div>
            <div className="cassette-body">
              <h3>Your habits, intact</h3>
              <p>
                Pipes, redirects, jobs, variables, pasted loops, functions,
                and aliases run natively. <code>source</code> and{' '}
                <code>eval</code> run through <code>/bin/sh</code> and keep
                their variables.
              </p>
            </div>
          </article>
          <article className="cassette">
            <div className="cassette-label">
              <span>02</span>
              <CassetteReels />
            </div>
            <div className="cassette-body">
              <h3>Typed data pipelines</h3>
              <p>
                <code>where</code>, <code>sort-by</code>, <code>group-by</code>,
                and exact <code>math</code> over JSON, YAML, TOML, CSV, and
                files, in colored tables that fit your terminal.
              </p>
            </div>
          </article>
          <article className="cassette">
            <div className="cassette-label">
              <span>03</span>
              <CassetteReels />
            </div>
            <div className="cassette-body">
              <h3>Sandboxed Lua</h3>
              <p>
                One restricted, resource-budgeted Lua 5.5.1 runtime powers the
                programmable surface behind a Rust-validated boundary.
              </p>
            </div>
          </article>
          <article className="cassette">
            <div className="cassette-label">
              <span>04</span>
              <CassetteReels />
            </div>
            <div className="cassette-body">
              <h3>Completion like Zsh</h3>
              <p>
                Tab inserts, extends, and lists as Zsh does, asks Zsh and tools
                like <code>docker</code> and <code>kubectl</code> for values,
                and documents every candidate.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="gallery-title">
        <p className="section-label">See it</p>
        <div className="section-heading">
          <h2 id="gallery-title">Real sessions, real output.</h2>
          <p>
            Every image comes from the published v0.7.0 release binary running
            an isolated demo workspace.
          </p>
        </div>
        <div className="gallery-grid">
          {[
            ['completion', 'Completion with documentation', 'Tab after git checkout lists the project\'s feature branches with documentation beside them.'],
            ['posix-habits', 'Pasted Bash keeps working', 'source .env sets variables that a pasted for-loop then uses.'],
            ['data-table', 'Typed data from a file', 'open services.json renders a colored table of services, regions, latencies, and statuses.'],
            ['data-pipeline', 'Readable pipelines', 'A where, sort-by, and select pipeline, a group-by, and an exact math avg.'],
          ].map(([name, title, alt]) => (
            <figure key={name} className="cassette gallery-shot">
              <div className="cassette-label">
                <span>{title}</span>
                <CassetteReels />
              </div>
              <Image
                src={`/screenshots/${name}.png`}
                width={1200}
                height={600}
                alt={alt}
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </figure>
          ))}
        </div>
      </section>

      <section>
        <p className="section-label">Designed around boundaries</p>
        <div className="section-heading">
          <h2>Three modes of work. No hidden coercion.</h2>
          <p>
            Command mode moves bytes. Data mode moves typed values. Lua
            handles general-purpose logic inside a constrained runtime. The
            boundary is visible every time you cross it.
          </p>
        </div>

        <div className="ribbon-wrap">
          <svg
            viewBox="0 0 1000 200"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Command, data, and Lua cassettes connected by tape into Quirl"
          >
            <rect
              x="10"
              y="70"
              width="150"
              height="60"
              rx="10"
              fill="var(--lp-panel)"
              stroke="var(--lp-magenta)"
              strokeWidth="2"
            />
            <text
              x="85"
              y="105"
              textAnchor="middle"
              fill="var(--lp-text)"
              fontFamily="var(--font-display), cursive"
              fontSize="15"
            >
              CMD
            </text>
            <rect
              x="290"
              y="70"
              width="150"
              height="60"
              rx="10"
              fill="var(--lp-panel)"
              stroke="var(--lp-cyan)"
              strokeWidth="2"
            />
            <text
              x="365"
              y="105"
              textAnchor="middle"
              fill="var(--lp-text)"
              fontFamily="var(--font-display), cursive"
              fontSize="15"
            >
              DATA
            </text>
            <rect
              x="570"
              y="70"
              width="150"
              height="60"
              rx="10"
              fill="var(--lp-panel)"
              stroke="var(--lp-amber)"
              strokeWidth="2"
            />
            <text
              x="645"
              y="105"
              textAnchor="middle"
              fill="var(--lp-text)"
              fontFamily="var(--font-display), cursive"
              fontSize="15"
            >
              LUA
            </text>
            <rect
              x="850"
              y="60"
              width="140"
              height="80"
              rx="10"
              fill="var(--lp-panel)"
              stroke="var(--lp-lime)"
              strokeWidth="2.5"
            />
            <text
              x="920"
              y="105"
              textAnchor="middle"
              fill="var(--lp-lime)"
              fontFamily="var(--font-display), cursive"
              fontSize="16"
            >
              QUIRL
            </text>

            <path
              d="M160,100 C210,100 240,100 290,100"
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="3"
              strokeDasharray="2 6"
            />
            <path
              d="M440,100 C480,100 530,100 570,100"
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="3"
              strokeDasharray="2 6"
            />
            <path
              d="M720,100 C770,100 800,100 850,100"
              fill="none"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="3"
              strokeDasharray="2 6"
            />
          </svg>
        </div>
        <Link
          href="/docs/architecture/product-and-language-design"
          className="text-link"
        >
          Read the language design →
        </Link>
      </section>

      <section>
        <div className="cassette status-cassette">
          <div className="cassette-label">
            <span>RELEASE NOTES</span>
            <CassetteReels />
          </div>
          <div className="cassette-body">
            <h2>Choose how long scripts can run</h2>
            <p>
              Quirl 0.8 lets scripts run until they finish or you cancel them.
              To stop a script after a minute, use <code>quirl run --timeout 60</code>.
            </p>
            <Link href="/docs/project/changelog" className="text-link">
              Read the changelog →
            </Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-brand">
          <Image src="/logo.png" width={22} height={22} alt="" />
          <span>Quirl</span>
        </div>
        <a href="https://nheer.io/?v=1">More projects ↗</a>
        <nav>
          <Link href="/docs/project/security">Security</Link>
          <Link href="/docs/contributing">Contributing</Link>
          <a href="https://github.com/niklas-heer/quirl">GitHub</a>
        </nav>
        <p>Daily totals count homepage views, pipeline edits and runs, video plays and clicks on installation, docs and GitHub links. We never collect your commands.</p>
      </footer>
    </main>
  );
}
