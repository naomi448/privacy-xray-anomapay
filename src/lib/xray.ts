// Core domain logic for Privacy X-Ray.
// Pure functions only — unit-tested in xray.test.ts.

export type Viewpoint = "public" | "recipient" | "proving";
export type TokenSymbol = "USDT" | "USDC" | "XAUm";

export interface Scenario {
  sender: string;
  recipient: string;
  token: TokenSymbol;
  amount: string;
}

export type FieldKey = "sender" | "receiver" | "amount" | "token" | "timing";
export type Visibility = "visible" | "hidden" | "partial";

export interface FieldView {
  key: FieldKey;
  label: string;
  value: string;
  visibility: Visibility;
  note: string;
}

export interface StepView {
  id: string;
  title: string;
  summary: string;
  fields: FieldView[];
}

export const FIELD_LABELS: Record<FieldKey, string> = {
  sender: "Sender",
  receiver: "Receiver",
  amount: "Amount",
  token: "Token",
  timing: "Timing",
};

const v = (
  key: FieldKey,
  value: string,
  visibility: Visibility,
  note: string,
): FieldView => ({ key, label: FIELD_LABELS[key], value, visibility, note });

/** Steps of a plain public ERC-20 transfer, as seen from a viewpoint. */
export function publicTransferSteps(s: Scenario, vp: Viewpoint): StepView[] {
  const amt = `${s.amount || "0"} ${s.token}`;
  if (vp === "proving") {
    return [
      {
        id: "pub-proving",
        title: "No proving service involved",
        summary:
          "A public transfer needs no prover. Everything is already on-chain in plaintext, so there is no extra party to trust — and nothing is hidden from anyone else either.",
        fields: [
          v("sender", s.sender, "visible", "Same data as the public sees."),
          v("receiver", s.recipient, "visible", "Same data as the public sees."),
          v("amount", amt, "visible", "Same data as the public sees."),
          v("token", s.token, "visible", "Same data as the public sees."),
          v("timing", "Block timestamp", "visible", "Same data as the public sees."),
        ],
      },
    ];
  }
  return [
    {
      id: "pub-transfer",
      title: "Public ERC-20 transfer on BNB Smart Chain",
      summary:
        vp === "recipient"
          ? `${s.recipient} receives the funds and can see exactly who sent them and how much — and so can everyone else, forever.`
          : "One transaction, permanently readable by anyone with a block explorer. Sender, receiver and amount are linked in a single public record.",
      fields: [
        v("sender", s.sender, "visible", "Sending wallet address is in the transaction."),
        v("receiver", s.recipient, "visible", "Receiving wallet address is in the transaction."),
        v("amount", amt, "visible", "Exact amount is in the Transfer event log."),
        v("token", s.token, "visible", "Token contract address is public."),
        v("timing", "Exact block time", "visible", "Timestamped to the second, forever."),
      ],
    },
  ];
}

/** Steps of the AnomaPay mint -> shielded transfer -> burn flow. */
export function anomaPaySteps(s: Scenario, vp: Viewpoint): StepView[] {
  const amt = `${s.amount || "0"} ${s.token}`;
  if (vp === "public") {
    return [
      {
        id: "mint",
        title: "1 · Mint (deposit into the shielded pool)",
        summary:
          "Funds move from a public wallet into the AnomaPay pool via Permit2. This edge is public: the depositing address, token and amount are visible.",
        fields: [
          v("sender", s.sender, "visible", "Depositing wallet address is public."),
          v("receiver", "Shielded pool", "partial", "The pool is known; who inside it owns what is not."),
          v("amount", amt, "visible", "Deposit amount is visible on-chain."),
          v("token", s.token, "visible", "Token contract is public."),
          v("timing", "Exact block time", "visible", "Deposit time is public."),
        ],
      },
      {
        id: "shielded",
        title: "2 · Shielded transfer (Pay Address to Pay Address)",
        summary:
          "Inside the pool, ownership moves between Pay Addresses. A public observer sees that a valid shielded transaction happened — not who sent, who received, or how much.",
        fields: [
          v("sender", "Hidden", "hidden", "Sender identity is not revealed."),
          v("receiver", "Hidden", "hidden", "Receiver identity is not revealed."),
          v("amount", "Hidden", "hidden", "Amount is not revealed."),
          v("token", "Hidden in transfer", "hidden", "Which asset moved is not revealed to observers."),
          v("timing", "Transaction time only", "partial", "That a transaction occurred is visible; its contents are not."),
        ],
      },
      {
        id: "burn",
        title: "3 · Burn (withdraw to a public wallet)",
        summary:
          "Funds leave the pool to a public wallet. This edge is public again — which is why matching amounts and timing between mint and burn can leak the link.",
        fields: [
          v("sender", "Shielded pool", "partial", "The pool is known; whose funds left is not."),
          v("receiver", s.recipient, "visible", "Withdrawal wallet address is public."),
          v("amount", amt, "visible", "Withdrawal amount is visible on-chain."),
          v("token", s.token, "visible", "Token contract is public."),
          v("timing", "Exact block time", "visible", "Withdrawal time is public."),
        ],
      },
    ];
  }
  if (vp === "recipient") {
    return [
      {
        id: "mint-r",
        title: "1 · Mint (deposit into the shielded pool)",
        summary: `${s.recipient} is not involved yet. Like everyone else, they could see a public deposit happen, but nothing connects it to them.`,
        fields: [
          v("sender", "A public deposit", "partial", "Visible on-chain, but not linked to the recipient."),
          v("receiver", "Shielded pool", "partial", "No link to the eventual recipient."),
          v("amount", "Public, unlinked", "partial", "Amount is public; ownership inside the pool is not."),
          v("token", s.token, "visible", "Token contract is public."),
          v("timing", "Exact block time", "visible", "Deposit time is public."),
        ],
      },
      {
        id: "shielded-r",
        title: "2 · Shielded transfer (Pay Address to Pay Address)",
        summary: `${s.recipient} receives shielded funds at their Pay Address and learns the amount they received. The sender's identity is not revealed to them by the protocol.`,
        fields: [
          v("sender", "Hidden", "hidden", "Recipient does not learn who sent it."),
          v("receiver", s.recipient, "visible", "They know their own Pay Address received funds."),
          v("amount", amt, "visible", "Recipient sees the amount they received."),
          v("token", s.token, "visible", "Recipient sees which asset arrived."),
          v("timing", "Arrival time", "visible", "Recipient knows when it arrived."),
        ],
      },
      {
        id: "burn-r",
        title: "3 · Burn (withdraw to a public wallet)",
        summary: `When ${s.recipient} withdraws, their public wallet and the amount become visible — their choice, at their time.`,
        fields: [
          v("sender", "Shielded pool", "partial", "Source inside the pool stays hidden."),
          v("receiver", s.recipient, "visible", "Their withdrawal wallet is public."),
          v("amount", amt, "visible", "Withdrawal amount is public."),
          v("token", s.token, "visible", "Token contract is public."),
          v("timing", "Exact block time", "visible", "Withdrawal time is public."),
        ],
      },
    ];
  }
  // proving service
  return [
    {
      id: "mint-p",
      title: "1 · Mint (deposit into the shielded pool)",
      summary:
        "The proving/transaction service helps construct the transaction, so it temporarily sees the witness data needed to build the proof.",
      fields: [
        v("sender", s.sender, "visible", "Seen in witness data while proving."),
        v("receiver", "Shielded pool", "partial", "Pool deposit; internal ownership stays shielded."),
        v("amount", amt, "visible", "Seen in witness data while proving."),
        v("token", s.token, "visible", "Seen in witness data while proving."),
        v("timing", "Request time", "visible", "Service sees when it was asked."),
      ],
    },
    {
      id: "shielded-p",
      title: "2 · Shielded transfer (Pay Address to Pay Address)",
      summary:
        "This is the honest caveat: to generate the proof, the service temporarily sees transfer metadata. It does not gain authority to spend the funds, and the public still sees nothing — but the service is a party you are trusting with metadata.",
      fields: [
        v("sender", s.sender, "visible", "Metadata visible to the prover, not to the public."),
        v("receiver", s.recipient, "visible", "Metadata visible to the prover, not to the public."),
        v("amount", amt, "visible", "Metadata visible to the prover, not to the public."),
        v("token", s.token, "visible", "Metadata visible to the prover, not to the public."),
        v("timing", "Request time", "visible", "Service sees when it was asked."),
      ],
    },
    {
      id: "burn-p",
      title: "3 · Burn (withdraw to a public wallet)",
      summary:
        "As with the mint, the service sees the witness data for the withdrawal proof. No spending authority changes hands.",
      fields: [
        v("sender", "Shielded pool", "partial", "Internal source stays shielded."),
        v("receiver", s.recipient, "visible", "Seen in witness data while proving."),
        v("amount", amt, "visible", "Seen in witness data while proving."),
        v("token", s.token, "visible", "Seen in witness data while proving."),
        v("timing", "Request time", "visible", "Service sees when it was asked."),
      ],
    },
  ];
}

/** Count of hidden fields across steps — used for the headline comparison. */
export function hiddenFieldCount(steps: StepView[]): { hidden: number; total: number } {
  let hidden = 0;
  let total = 0;
  for (const step of steps) {
    for (const f of step.fields) {
      total += 1;
      if (f.visibility === "hidden") hidden += 1;
    }
  }
  return { hidden, total };
}

// ---------------------------------------------------------------------------
// Leak checklist
// ---------------------------------------------------------------------------

export interface LeakItem {
  id: string;
  label: string;
  detail: string;
  weight: number;
  recommendation: string;
}

export const LEAK_ITEMS: LeakItem[] = [
  {
    id: "same-amount",
    label: "Deposit and withdrawal amounts match exactly",
    detail: "Minting 1,000 USDT and later burning exactly 1,000 USDT makes the two public edges easy to pair up.",
    weight: 30,
    recommendation:
      "Break the amount link: withdraw a different amount than you deposited, split withdrawals, or keep a shielded balance so in/out amounts differ.",
  },
  {
    id: "close-timing",
    label: "Withdrawal happens minutes after the deposit",
    detail: "A mint followed quickly by a burn of a similar size is a strong timing signal, even with the middle hidden.",
    weight: 25,
    recommendation:
      "Add time between mint and burn. Hours or days inside the pool blend your edges into everyone else's activity.",
  },
  {
    id: "known-deposit",
    label: "Deposit wallet is tied to your identity",
    detail: "If the depositing address is your known salary, exchange or ENS-linked wallet, the public edge already names you.",
    weight: 20,
    recommendation:
      "Treat the deposit address as public forever. Use a wallet you are comfortable being linked to the deposit itself.",
  },
  {
    id: "quiet-pool",
    label: "The token/pool is quiet",
    detail: "Shielding works by blending into a crowd. In a thin pool there are few other deposits to hide among.",
    weight: 15,
    recommendation:
      "Prefer liquid assets (e.g. major stablecoins) and busy periods so your edges have company.",
  },
  {
    id: "public-pay-address",
    label: "Pay Address is posted publicly with your name",
    detail: "A Pay Address itself reveals no balance or history, but posting it next to your identity tells the world where to send — and what to watch.",
    weight: 10,
    recommendation:
      "Share Pay Addresses privately where possible, and use separate addresses for separate contexts.",
  },
];

export interface LeakResult {
  score: number; // 0..100, higher = easier to link
  level: "low" | "medium" | "high";
  headline: string;
  recommendations: string[];
}

export function scoreLeaks(selectedIds: string[]): LeakResult {
  const selected = LEAK_ITEMS.filter((i) => selectedIds.includes(i.id));
  const score = Math.min(100, selected.reduce((sum, i) => sum + i.weight, 0));
  const level = score >= 55 ? "high" : score >= 25 ? "medium" : "low";
  const headline =
    level === "high"
      ? "An observer could plausibly link your deposit and withdrawal edges."
      : level === "medium"
        ? "The shielded middle holds, but your public edges are leaving clues."
        : "Your public edges give an observer very little to work with.";
  return {
    score,
    level,
    headline,
    recommendations: selected.map((i) => i.recommendation),
  };
}

export function leakReportText(selectedIds: string[], result: LeakResult): string {
  const lines = [
    "Privacy X-Ray — AnomaPay leak checklist",
    `Linkability score: ${result.score}/100 (${result.level})`,
    result.headline,
    "",
    "Conditions present:",
    ...(selectedIds.length
      ? LEAK_ITEMS.filter((i) => selectedIds.includes(i.id)).map((i) => `- ${i.label}`)
      : ["- none"]),
    "",
    "Recommendations:",
    ...(result.recommendations.length
      ? result.recommendations.map((r) => `- ${r}`)
      : ["- Keep doing what you are doing."]),
  ];
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Pay Address format pre-check (the SDK does the authoritative validation)
// ---------------------------------------------------------------------------

/** Cheap shape check before calling into the SDK: Base64URL-ish, plausible length. */
export function payAddressShapeOk(input: string): boolean {
  const s = input.trim();
  if (s.length < 100 || s.length > 260) return false;
  return /^[A-Za-z0-9_-]+={0,2}$/.test(s);
}

export function truncateMiddle(s: string, head = 10, tail = 8): string {
  if (s.length <= head + tail + 1) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
