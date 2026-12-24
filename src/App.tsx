import Simulator from "./components/Simulator";
import LeakChecklist from "./components/LeakChecklist";
import PayAddressTools from "./components/PayAddressTools";

const HIDES = [
  "Who sent a shielded transfer",
  "Who received it",
  "How much was sent",
  "Which asset moved inside the pool",
  "Your balance and history behind a Pay Address",
];

const DOESNT_HIDE = [
  "The wallet that deposits (mint) and its amount",
  "The wallet that withdraws (burn) and its amount",
  "Deposit and withdrawal timing",
  "Metadata the proving service sees while building your proof",
  "Links you create yourself: matching amounts, fast round-trips, public posts",
];

export default function App() {
  return (
    <div className="page">
      <header className="hero">
        <div className="hero-badge">BNB Chain Privacy Hackathon · AnomaPay track</div>
        <h1>
          Privacy <span className="gradient-text">X-Ray</span> for AnomaPay
        </h1>
        <p className="hero-sub">
          See exactly who sees what in a shielded payment on BNB Chain — before you trust it with
          your salary, your invoices, or your savings.
        </p>
        <div className="hero-actions">
          <a className="btn" href="#simulator">
            Run the X-Ray
          </a>
          <a className="btn btn-ghost" href="#tools">
            Try a real Pay Address
          </a>
        </div>
        <div className="flow-strip" aria-label="AnomaPay flow">
          <span>Public wallet</span>
          <span className="flow-arrow">→ mint →</span>
          <span className="flow-shielded">Shielded pool · Pay Address to Pay Address</span>
          <span className="flow-arrow">→ burn →</span>
          <span>Public wallet</span>
        </div>
      </header>

      <main>
        <Simulator />
        <LeakChecklist />
        <PayAddressTools />

        <section id="honest" className="section">
          <h2>What AnomaPay hides — and what it doesn't</h2>
          <p className="section-lede">
            Privacy tools earn trust by being precise about their edges. Here is the honest split.
          </p>
          <div className="hides-grid">
            <div className="card hides-yes">
              <h3>Hidden from the public</h3>
              <ul>
                {HIDES.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div className="card hides-no">
              <h3>Not hidden — plan around it</h3>
              <ul>
                {DOESNT_HIDE.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="muted center">
            The proving service temporarily sees witness metadata to generate proofs, but it does
            not gain authority to spend your funds. Read the details in the{" "}
            <a href="https://docs.anoma.net" target="_blank" rel="noreferrer">
              AnomaPay documentation
            </a>{" "}
            and try the real thing at{" "}
            <a href="https://anomapay.app" target="_blank" rel="noreferrer">
              anomapay.app
            </a>
            .
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>
          Privacy X-Ray is an educational simulator built for the BNB Chain Privacy Hackathon
          (AnomaPay track). It does not execute transfers, hold funds, or talk to any backend.
          Pay Address tools run locally with the official AnomaPay SDK.
        </p>
      </footer>
    </div>
  );
}
