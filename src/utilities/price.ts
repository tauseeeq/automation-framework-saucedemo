// Money helpers. Amounts are compared in whole cents to avoid floating-point
// drift (0.1 + 0.2 !== 0.3).

// Turns a label like "$29.99", "Item total: $45.98" or "Tax: $3.68" into 29.99 etc.
export function parsePrice(label: string): number {
  const match = label.replace(/,/g, '').match(/(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Could not parse a price from "${label}"`);
  }
  return Number(match[1]);
}

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

// Sum of amounts, exact to the cent.
export function sumPrices(amounts: number[]): number {
  return fromCents(amounts.reduce((sum, amount) => sum + toCents(amount), 0));
}

// Tax on an amount, rounded to the nearest cent.
export function taxOn(amount: number, rate: number): number {
  return fromCents(Math.round(toCents(amount) * rate));
}
