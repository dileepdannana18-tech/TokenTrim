import { useState } from "react";
import { compareInvoice } from "../lib/invoice";

const money = (amount: number) =>
  Math.abs(amount).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

export default function Invoice({
  current,
  net,
}: {
  current: number;
  net: number;
}) {
  const [value, setValue] = useState("");
  const comparison = compareInvoice(value, current, net);
  return (
    <details className="invoice">
      <summary>Compare with your actual bill</summary>
      <p id="invoice-note">
        Use the same month and workloads, excluding taxes. This amount stays in
        this tab and is excluded from shared reports. Changing workloads clears
        it.
      </p>
      <label>
        Monthly invoice (USD)
        <input
          inputMode="decimal"
          autoComplete="off"
          placeholder="e.g. 65.00"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-describedby="invoice-note invoice-result"
          aria-invalid={comparison === "invalid"}
        />
      </label>
      <p role="status" id="invoice-result">
        {comparison === "invalid"
          ? "Enter up to 12 digits and at most two decimal places, without commas or a currency symbol."
          : comparison && (
              <>
                {comparison.difference === 0
                  ? "Your invoice matches the list estimate."
                  : `Your invoice is ${money(comparison.difference)} ${comparison.difference > 0 ? "above" : "below"} the list estimate.`}{" "}
                {comparison.potential > 0
                  ? `The optimised estimate is ${money(comparison.potential)} less than your bill.`
                  : comparison.potential < 0
                    ? `The optimised estimate is ${money(comparison.potential)} more than your bill. Check existing discounts before switching.`
                    : "The optimised estimate matches your bill."}
              </>
            )}
      </p>
    </details>
  );
}
