// Short note: pass when no valid bid exists (the ceiling is not above the
// cost of 3 points per capacity unit, or the order is bigger than the
// capacity left). Otherwise bid a whole number above cost and at or below
// the ceiling. The bid sits nearer the ceiling when capacity is scarce
// against the orders still to come, and nearer cost when capacity is
// plentiful; from seat 2 it shades one point lower, since seat 1 wins ties.
// Every step is plain arithmetic on the line itself, so the same input
// always gives the same output.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputDir = "/input";
const outputDir = "/output";
const name = readdirSync(inputDir).find((f) => f.endsWith(".in")) as string;
const text = readFileSync(`${inputDir}/${name}`, "utf8");
const lines = text.split("\n").filter((l) => l.trim() !== "");
const n = Number(lines[0]);
const answers: string[] = [];

for (let i = 1; i <= n; i++) {
  const [order, size, ceiling, capacity, seat] = lines[i].trim().split(/\s+/).map(Number);
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    answers.push("pass");
    continue;
  }
  const low = cost + 1;
  const ordersLeft = 31 - order;
  // Scarcity: how tight capacity is against what the remaining orders
  // could still ask for. 0 = plenty left, 1 = nearly out.
  const scarcity = Math.min(1, Math.max(0, 1 - capacity / (5 * ordersLeft)));
  let bid = low + Math.floor((ceiling - low) * (0.2 + 0.55 * scarcity));
  // Spending the very last units early has to pay: shade up a point when
  // this order would empty the bot with plenty of orders still to come.
  if (capacity === size && ordersLeft > 5 && bid < ceiling) bid += 1;
  if (seat === 2 && bid > low) bid -= 1;
  bid = Math.min(ceiling, Math.max(low, bid));
  answers.push(String(bid));
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/${name.replace(/\.in$/, ".out")}`, answers.join("\n") + "\n");
