// Compare in cents because the displayed estimates are rounded to cents.
export function compareInvoice(raw: string, current: number, net: number) {
  const value = raw.trim();
  if (!value) return null;
  if (!/^\d{1,12}(?:\.\d{1,2})?$/.test(value)) return "invalid";
  const [whole, cents = ""] = value.split(".");
  const paid = Number(whole) * 100 + Number(cents.padEnd(2, "0"));
  const rounded = (amount: number) =>
    Math.round(
      Number(
        amount.toLocaleString("en-US", {
          useGrouping: false,
          maximumFractionDigits: 2,
        }),
      ) * 100,
    );
  return {
    difference: (paid - rounded(current)) / 100,
    potential: (paid - rounded(net)) / 100,
  };
}
