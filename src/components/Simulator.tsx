import { useMemo, useState } from "react";
import {
  anomaPaySteps,
  hiddenFieldCount,
  publicTransferSteps,
  type Scenario,
  type StepView,
  type TokenSymbol,
  type Viewpoint,
} from "../lib/xray";

const VIEWPOINTS: { id: Viewpoint; label: string; blurb: string }[] = [
  { id: "public", label: "Public / block explorer", blurb: "Anyone, forever, for free." },
  { id: "recipient", label: "Recipient", blurb: "The person being paid." },
  { id: "proving", label: "Proving service", blurb: "Builds the zero-knowledge proof." },
];

function StepCard({ step }: { step: StepView }) {
  return (
    <article className="step-card">
      <h4>{step.title}</h4>
      <p className="step-summary">{step.summary}</p>
      <ul className="field-list">
        {step.fields.map((f) => (
          <li key={f.key} className={`field field-${f.visibility}`}>
            <span className="field-label">{f.label}</span>
            <span className="field-value">{f.value}</span>
            <span className={`badge badge-${f.visibility}`}>
              {f.visibility === "visible" ? "Visible" : f.visibility === "hidden" ? "Hidden" : "Partial"}
            </span>
            <span className="field-note">{f.note}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function Simulator() {
  const [scenario, setScenario] = useState<Scenario>({
    sender: "Alice (freelancer's client)",
    recipient: "Bob (freelancer)",
    token: "USDT",
    amount: "1000",
  });
  const [vp, setVp] = useState<Viewpoint>("public");

  const pubSteps = useMemo(() => publicTransferSteps(scenario, vp), [scenario, vp]);
  const anoSteps = useMemo(() => anomaPaySteps(scenario, vp), [scenario, vp]);
  const pubHidden = hiddenFieldCount(pubSteps);
  const anoHidden = hiddenFieldCount(anoSteps);

  const set = (patch: Partial<Scenario>) => setScenario((s) => ({ ...s, ...patch }));

  return (
    <section id="simulator" className="section">
      <h2>Who sees what?</h2>
      <p className="section-lede">
        Configure a payment, pick a viewpoint, and compare a plain public transfer with the
        AnomaPay flow: mint into the shielded pool, transfer between Pay Addresses, burn back out.
      </p>

      <div className="controls card">
        <label>
          Sender
          <input value={scenario.sender} onChange={(e) => set({ sender: e.target.value })} />
        </label>
        <label>
          Recipient
          <input value={scenario.recipient} onChange={(e) => set({ recipient: e.target.value })} />
        </label>
        <label>
          Token
          <select
            value={scenario.token}
            onChange={(e) => set({ token: e.target.value as TokenSymbol })}
          >
            <option value="USDT">USDT</option>
            <option value="USDC">USDC</option>
            <option value="XAUm">XAUm (tokenized gold)</option>
          </select>
        </label>
        <label>
          Amount
          <input
            inputMode="decimal"
            value={scenario.amount}
            onChange={(e) => set({ amount: e.target.value.replace(/[^0-9.]/g, "") })}
          />
        </label>
        <div className="chain-chip">Chain: BNB Smart Chain</div>
      </div>

      <div className="viewpoint-tabs" role="tablist" aria-label="Viewpoint">
        {VIEWPOINTS.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={vp === v.id}
            className={vp === v.id ? "tab active" : "tab"}
            onClick={() => setVp(v.id)}
          >
            <span className="tab-label">{v.label}</span>
            <span className="tab-blurb">{v.blurb}</span>
          </button>
        ))}
      </div>

      <div className="compare-grid">
        <div className="compare-col">
          <h3>
            Public ERC-20 transfer{" "}
            <span className="hidden-count">
              {pubHidden.hidden}/{pubHidden.total} fields hidden
            </span>
          </h3>
          {pubSteps.map((s) => (
            <StepCard key={s.id} step={s} />
          ))}
        </div>
        <div className="compare-col">
          <h3>
            AnomaPay shielded flow{" "}
            <span className="hidden-count accent">
              {anoHidden.hidden}/{anoHidden.total} fields hidden
            </span>
          </h3>
          {anoSteps.map((s) => (
            <StepCard key={s.id} step={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
