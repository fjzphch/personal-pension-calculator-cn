// Extracts the pure calculate() function from index.html and verifies it.
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const match = html.match(/\/\/ <calc>([\s\S]*?)\/\/ <\/calc>/);
if (!match) throw new Error("calc block not found in index.html");
const calculate = new Function(`${match[1]}; return calculate;`)();

const approx = (actual, expected, label) => {
  if (Math.abs(actual - expected) > 1e-9) {
    throw new Error(`${label}: expected ${expected}, got ${actual}`);
  }
};

// 20% bracket, full contribution: the canonical example.
let r = calculate(0.20, 12000, 35);
approx(r.multiple, 1.2125, "20% multiple");
approx(r.totalExcess, 0.2125, "20% total excess");
approx(r.netSaving, 2040, "20% net saving");
approx(r.afterTaxCost, 9600, "20% after-tax cost");
if (Math.abs(r.annualizedExcess - 0.0055) > 0.0001) {
  throw new Error(`20%/35y annualized: expected ~0.55%, got ${r.annualizedExcess}`);
}

// 3% bracket: no excess.
r = calculate(0.03, 12000, 30);
approx(r.multiple, 1, "3% multiple");
approx(r.netSaving, 0, "3% net saving");

// Contribution size must not affect multiple or annualized excess.
const a = calculate(0.30, 12000, 20);
const b = calculate(0.30, 6000, 20);
approx(a.multiple, b.multiple, "amount independence (multiple)");
approx(a.annualizedExcess, b.annualizedExcess, "amount independence (annualized)");
approx(b.netSaving, a.netSaving / 2, "net saving scales with amount");

console.log("all tests passed");
