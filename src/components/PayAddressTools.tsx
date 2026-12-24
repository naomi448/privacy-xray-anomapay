import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { bytesToHex, payAddressShapeOk, truncateMiddle } from "../lib/xray";

// The official AnomaPay SDK is loaded lazily so the simulator and checklist
// stay instant; the WASM-backed keyring code only loads when asked.
async function loadSdk() {
  const sdk = await import("@anomaorg/anoma-app-sdk");
  try {
    // Initializes the ARM/WASM proving bindings. Keyring generation and
    // Pay Address validation are pure JS and work without it, so a WASM
    // load failure must not break these learning tools.
    await sdk.initSdk();
  } catch {
    // Deliberately ignored — see above.
  }
  return sdk;
}

interface DecodedSummary {
  authority: string;
  nullifierCommitment: string;
  discovery: string;
  encryption: string;
}

export default function PayAddressTools() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payAddress, setPayAddress] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [input, setInput] = useState("");
  const [validation, setValidation] = useState<
    | { ok: true; summary: DecodedSummary }
    | { ok: false; reason: string }
    | null
  >(null);

  const generate = async () => {
    setBusy(true);
    setError(null);
    try {
      const sdk = await loadSdk();
      // Keyring lives only in this function's scope / component state.
      // It is never stored, sent anywhere, or displayed.
      const keyring = sdk.createUserKeyring();
      setPayAddress(sdk.getPayAddressFromKeyring(keyring));
    } catch (e) {
      setError(`SDK failed to generate a keyring: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const validate = async () => {
    setError(null);
    const candidate = input.trim();
    if (!payAddressShapeOk(candidate)) {
      setValidation({
        ok: false,
        reason:
          "That does not look like a Pay Address (expected a ~180-character Base64URL string). An EVM 0x address is not a Pay Address.",
      });
      return;
    }
    setBusy(true);
    try {
      const sdk = await loadSdk();
      if (!sdk.isValidPayAddress(candidate)) {
        setValidation({
          ok: false,
          reason: "The SDK rejected this address — checksum or structure is invalid.",
        });
        return;
      }
      const keys = sdk.decodePayAddress(candidate);
      setValidation({
        ok: true,
        summary: {
          authority: truncateMiddle(bytesToHex(keys.authorityPublicKey), 12, 8),
          nullifierCommitment: truncateMiddle(bytesToHex(keys.nullifierKeyCommitment), 12, 8),
          discovery: truncateMiddle(bytesToHex(keys.discoveryPublicKey), 12, 8),
          encryption: truncateMiddle(bytesToHex(keys.encryptionPublicKey), 12, 8),
        },
      });
    } catch (e) {
      setValidation({
        ok: false,
        reason: `Validation error: ${e instanceof Error ? e.message : String(e)}`,
      });
    } finally {
      setBusy(false);
    }
  };

  const copyAddress = async () => {
    if (!payAddress) return;
    await navigator.clipboard.writeText(payAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="tools" className="section">
      <h2>Try a real Pay Address</h2>
      <p className="section-lede">
        Generated and validated locally in your browser with the official{" "}
        <code>@anomaorg/anoma-app-sdk</code>. No backend, no funds, no account.
      </p>

      <div className="warning card">
        <strong>Learning tool — read before you generate.</strong> The keyring behind a generated
        address exists only in this tab's memory and is gone when you close it. It is never stored
        or sent anywhere, and private keys are never shown.{" "}
        <strong>Do not send real funds to an address generated here</strong> — you would have no way
        to spend them. For real payments, use the official AnomaPay app.
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="tools-grid">
        <div className="card">
          <h3>Generate a Pay Address</h3>
          <p className="muted">
            Creates a fresh keyring locally (authority, nullifier, discovery and encryption keys)
            and encodes its public keys as a Pay Address.
          </p>
          <button className="btn" onClick={generate} disabled={busy}>
            {busy ? "Working…" : payAddress ? "Generate another" : "Generate Pay Address"}
          </button>
          {payAddress && (
            <div className="generated">
              <div className="qr-wrap">
                <QRCodeSVG value={payAddress} size={168} bgColor="#ffffff" fgColor="#0b0b12" />
              </div>
              <code className="address-box">{payAddress}</code>
              <div className="button-row">
                <button className="btn btn-ghost" onClick={copyAddress}>
                  {copied ? "Copied" : "Copy address"}
                </button>
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    setInput(payAddress);
                    setValidation(null);
                  }}
                >
                  Send to validator
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Validate a Pay Address</h3>
          <p className="muted">
            Paste any Pay Address. The SDK checks its structure and checksum, then decodes the four
            public keys inside it.
          </p>
          <textarea
            rows={4}
            placeholder="Paste a Pay Address (~180 characters, Base64URL)…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn" onClick={validate} disabled={busy || !input.trim()}>
            {busy ? "Working…" : "Validate with SDK"}
          </button>
          {validation &&
            (validation.ok ? (
              <div className="validation-ok">
                <p>
                  <span className="badge badge-hidden">Valid Pay Address</span>
                </p>
                <ul className="key-list">
                  <li>
                    <span>Authority public key</span>
                    <code>{validation.summary.authority}</code>
                  </li>
                  <li>
                    <span>Nullifier key commitment</span>
                    <code>{validation.summary.nullifierCommitment}</code>
                  </li>
                  <li>
                    <span>Discovery public key</span>
                    <code>{validation.summary.discovery}</code>
                  </li>
                  <li>
                    <span>Encryption public key</span>
                    <code>{validation.summary.encryption}</code>
                  </li>
                </ul>
                <p className="muted">
                  A Pay Address is safe to share: it reveals no balance and no history. What it
                  does reveal is in the leak checklist above.
                </p>
              </div>
            ) : (
              <div className="validation-bad">
                <p>
                  <span className="badge badge-visible">Invalid</span>
                </p>
                <p className="muted">{validation.reason}</p>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
