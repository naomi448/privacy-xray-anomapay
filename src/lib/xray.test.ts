import { describe, expect, it } from "vitest";
import {
  LEAK_ITEMS,
  anomaPaySteps,
  bytesToHex,
  hiddenFieldCount,
  leakReportText,
  payAddressShapeOk,
  publicTransferSteps,
  scoreLeaks,
  truncateMiddle,
  type Scenario,
} from "./xray";

const scenario: Scenario = {
  sender: "Alice",
  recipient: "Bob",
  token: "USDT",
  amount: "1000",
};

describe("who-sees-what model", () => {
  it("public transfer hides nothing from the public", () => {
    const { hidden, total } = hiddenFieldCount(publicTransferSteps(scenario, "public"));
    expect(total).toBe(5);
    expect(hidden).toBe(0);
  });

  it("shielded step hides sender, receiver, amount and token from the public", () => {
    const steps = anomaPaySteps(scenario, "public");
    const shielded = steps.find((s) => s.id === "shielded");
    expect(shielded).toBeDefined();
    const byKey = Object.fromEntries(shielded!.fields.map((f) => [f.key, f.visibility]));
    expect(byKey.sender).toBe("hidden");
    expect(byKey.receiver).toBe("hidden");
    expect(byKey.amount).toBe("hidden");
    expect(byKey.token).toBe("hidden");
  });

  it("mint and burn edges stay visible to the public", () => {
    const steps = anomaPaySteps(scenario, "public");
    const mint = steps.find((s) => s.id === "mint")!;
    const burn = steps.find((s) => s.id === "burn")!;
    expect(mint.fields.find((f) => f.key === "sender")?.visibility).toBe("visible");
    expect(mint.fields.find((f) => f.key === "amount")?.visibility).toBe("visible");
    expect(burn.fields.find((f) => f.key === "receiver")?.visibility).toBe("visible");
    expect(burn.fields.find((f) => f.key === "amount")?.visibility).toBe("visible");
  });

  it("recipient sees amount but not sender in the shielded step", () => {
    const steps = anomaPaySteps(scenario, "recipient");
    const shielded = steps.find((s) => s.id === "shielded-r")!;
    expect(shielded.fields.find((f) => f.key === "amount")?.visibility).toBe("visible");
    expect(shielded.fields.find((f) => f.key === "sender")?.visibility).toBe("hidden");
  });

  it("proving service sees metadata in the shielded step", () => {
    const steps = anomaPaySteps(scenario, "proving");
    const shielded = steps.find((s) => s.id === "shielded-p")!;
    expect(shielded.fields.every((f) => f.visibility === "visible")).toBe(true);
  });

  it("scenario values flow into the model", () => {
    const steps = anomaPaySteps({ ...scenario, amount: "42", token: "XAUm" }, "public");
    const mint = steps.find((s) => s.id === "mint")!;
    expect(mint.fields.find((f) => f.key === "amount")?.value).toBe("42 XAUm");
  });
});

describe("leak checklist scoring", () => {
  it("no conditions -> score 0, low", () => {
    const r = scoreLeaks([]);
    expect(r.score).toBe(0);
    expect(r.level).toBe("low");
    expect(r.recommendations).toHaveLength(0);
  });

  it("weights add up and cap at 100", () => {
    const all = LEAK_ITEMS.map((i) => i.id);
    const r = scoreLeaks(all);
    expect(r.score).toBe(100);
    expect(r.level).toBe("high");
    expect(r.recommendations).toHaveLength(LEAK_ITEMS.length);
  });

  it("same amount + close timing is high risk", () => {
    const r = scoreLeaks(["same-amount", "close-timing"]);
    expect(r.score).toBe(55);
    expect(r.level).toBe("high");
  });

  it("a single minor condition stays low", () => {
    const r = scoreLeaks(["public-pay-address"]);
    expect(r.score).toBe(10);
    expect(r.level).toBe("low");
  });

  it("unknown ids are ignored", () => {
    expect(scoreLeaks(["nope"]).score).toBe(0);
  });

  it("report text contains score and recommendations", () => {
    const ids = ["same-amount"];
    const text = leakReportText(ids, scoreLeaks(ids));
    expect(text).toContain("30/100");
    expect(text).toContain("Break the amount link");
  });
});

describe("pay address shape pre-check", () => {
  it("accepts a plausible Base64URL string", () => {
    expect(payAddressShapeOk("A".repeat(180))).toBe(true);
    expect(payAddressShapeOk("aB3-_".repeat(36))).toBe(true);
  });

  it("rejects short, long and non-Base64URL input", () => {
    expect(payAddressShapeOk("0x1234")).toBe(false);
    expect(payAddressShapeOk("A".repeat(300))).toBe(false);
    expect(payAddressShapeOk("!".repeat(180))).toBe(false);
    expect(payAddressShapeOk("")).toBe(false);
  });
});

describe("helpers", () => {
  it("truncateMiddle keeps head and tail", () => {
    expect(truncateMiddle("abcdefghijklmnop", 4, 3)).toBe("abcd…nop");
    expect(truncateMiddle("short", 10, 8)).toBe("short");
  });

  it("bytesToHex pads single digits", () => {
    expect(bytesToHex(new Uint8Array([0, 15, 255]))).toBe("000fff");
  });
});
