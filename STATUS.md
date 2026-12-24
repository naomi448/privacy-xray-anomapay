# Privacy X-Ray — status (24 Dec 2026)

Entry: BNB Chain Privacy Hackathon (HackQuest), AnomaPay track ($10,000).
Submission deadline: 16 Jan 2027 06:59 WIB. Yan joined 16 Dec 2026; build
approved by Yan 24 Dec 2026 ("Gas build Privacy X-Ray", then explicit approval
to use the official SDK).

## Done

- [x] Who-sees-what simulator (configurable scenario, 3 viewpoints,
      public transfer vs mint → shielded transfer → burn)
- [x] Leak checklist with 0–100 linkability score, recommendations,
      copy-report + JSON download
- [x] Real Pay Address generator + QR + validator/decoder via official
      `@anomaorg/anoma-app-sdk@2.0.1`, lazy-loaded, session-memory-only keyring,
      honest do-not-send-funds warning
- [x] "What AnomaPay hides / doesn't" section + docs.anoma.net / anomapay.app links
- [x] Dark responsive UI, BNB yellow + Anoma purple accents, no emoji icons
- [x] `npm test`: 16/16 vitest tests pass
- [x] `npm run build`: typecheck + Vite build pass; WASM asset bundled and
      served as `application/wasm` in preview (index + wasm both HTTP 200)
- [x] SDK runtime verified in Node: generated Pay Address is 184 chars,
      `isValidPayAddress` true, decode gives 33/33/33/32-byte keys,
      encode roundtrip matches, tampered address and EVM 0x address rejected
- [x] README.md, .gitignore, local git repo with first commit

## Not done — needs Yan

- [ ] Public GitHub repo + deploy: Yan approved "Gas push repo + deploy
      website" 24 Dec 2026. Vite `base: "./"` set, test 16/16 + build re-verified,
      and `.github/workflows/deploy.yml` added (npm ci → test → build →
      GitHub Pages with automatic enablement). BLOCKER: neither the Muse
      GitHub App nor Yan's fine-grained PAT may create a repository
      (both returned 403 on 24 Dec 2026). Yan must create the empty public
      repo `naomi448/privacy-xray-anomapay` himself (github.com/new, no
      README/.gitignore/license), then Muse pushes `main`; the workflow
      deploys to https://naomi448.github.io/privacy-xray-anomapay/
- [ ] Silent captioned video pitch
- [ ] Public X post introducing the product (exact text needs Yan's approval;
      no X OAuth connect)
- [ ] HackQuest submission (codebase + website + X post + video)
- [ ] Re-verify on HackQuest via Yan's Chrome: judging dates, AnomaPay judging
      criteria, any sandbox/backend instructions, draft editability

## Risks / notes

- Concept is educational + tools; judges may want a live transfer demo, which
  needs Heliax backend credentials + mainnet funds (conflicts with free/no-capital
  rule). Optional: ask organizers about sandbox access; the entry stands without it.
- SDK WASM asset is ~536 kB (176 kB gzip), lazy-loaded only for the tools section.
- `initSdk()` (ARM proving bindings) is best-effort: keyring/validation are pure
  JS in the SDK and verified working without it.
