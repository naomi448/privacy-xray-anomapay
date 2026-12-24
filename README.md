# Privacy X-Ray for AnomaPay

**Live site:** https://naomi448.github.io/privacy-xray-anomapay/
**Code:** https://github.com/naomi448/privacy-xray-anomapay

**See exactly who sees what in a shielded payment on BNB Chain.**

Built for the BNB Chain Privacy Hackathon, AnomaPay track: *"Use AnomaPay to make
onchain privacy easier to use or understand."* Privacy X-Ray is the "understand"
half, made interactive — plus real Pay Address tools powered by the official SDK.

## What it does

1. **Who-sees-what simulator** — Configure a payment (sender, recipient, token
   USDT/USDC/XAUm, amount, BNB Smart Chain) and compare, step by step:
   - a plain public ERC-20 transfer, vs
   - the AnomaPay flow: **mint** (deposit into the shielded pool) →
     **shielded transfer** (Pay Address to Pay Address) → **burn** (withdraw).
   Switch viewpoints — *public / block explorer*, *recipient*, *proving service* —
   and every field (sender, receiver, amount, token, timing) is marked
   Visible / Partial / Hidden with a plain-language note.
2. **Leak checklist** — Shielding hides the middle; your public edges can still
   betray you. Tick conditions (matching deposit/withdrawal amounts, close timing,
   identity-linked deposit wallet, quiet pool, publicly posted Pay Address) to get
   a 0–100 linkability score, concrete recommendations, and a copyable/downloadable
   report (text or JSON).
3. **Real Pay Address tools** — Generate a Pay Address locally in the browser and
   validate/decode any Pay Address, using the official
   [`@anomaorg/anoma-app-sdk`](https://www.npmjs.com/package/@anomaorg/anoma-app-sdk)
   (`createUserKeyring`, `getPayAddressFromKeyring`, `isValidPayAddress`,
   `decodePayAddress`). Includes QR code and copy-to-clipboard.
4. **Honest edges** — A plain "what AnomaPay hides / what it doesn't" summary,
   including the proving-service metadata caveat.

## Honest limitations

- This is an **educational simulator**. It does **not** execute transfers, hold
  funds, connect a wallet, or talk to any backend/indexer. Executing a real
  shielded transfer requires Anoma Pay backend access (credentials via Heliax)
  and mainnet funds — deliberately out of scope here.
- Generated keyrings exist **only in tab memory**, are never stored or sent
  anywhere, and private keys are never displayed. **Do not send real funds to an
  address generated here** — the keyring is gone when the tab closes. For real
  payments use [anomapay.app](https://anomapay.app).
- The visibility model follows the public AnomaPay documentation
  ([docs.anoma.net](https://docs.anoma.net)): deposit/withdrawal addresses and
  amounts are public; shielded transfers hide sender, receiver and amount from
  public observers; the proving/transaction service temporarily sees witness
  metadata to build proofs without gaining spending authority.

## Run locally

Requires Node 22+.

```bash
npm install
npm run dev      # development server
npm test         # vitest unit tests (visibility model, checklist scoring, format checks)
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
```

## Architecture

- Vite + React + TypeScript, no backend, fully static — deployable to any static host.
- `src/lib/xray.ts` — pure domain logic: the who-sees-what visibility model,
  leak-checklist scoring/recommendations, report export, format pre-checks.
  Covered by `src/lib/xray.test.ts` (16 tests).
- `src/components/` — `Simulator`, `LeakChecklist`, `PayAddressTools`.
- The AnomaPay SDK is **dynamically imported** only when the Pay Address tools are
  used, so the simulator and checklist load instantly; the SDK's WASM proving
  bindings are code-split into their own asset. Keyring generation and address
  validation are pure JS in the SDK and work even if WASM initialization fails.

## Credits

- AnomaPay and `@anomaorg/anoma-app-sdk` by Anoma / Heliax (Apache-2.0).
- Built for the BNB Chain Privacy Hackathon (HackQuest), AnomaPay track.
