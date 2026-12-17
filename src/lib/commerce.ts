export const MAX_MONEY_CENTS = 2_147_483_647;
export const MAX_CART_QUANTITY = 99;

export function fromUsdCents(cents: number) {
  return cents / 100;
}

export function parseUsdCents(value: string) {
  const price = value.trim();
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(price)) return null;
  const [dollars, cents = ""] = price.split(".");
  const amount = Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  return amount <= MAX_MONEY_CENTS ? amount : null;
}
