"use client";

import { Field } from "@/components/ui/Fields";
import { CURRENCIES } from "@/lib/constants";

/** Asking price and currency. A blank price means "price on request". */
export default function SaleFields({ price, currency, onPrice, onCurrency }: { price: string; currency: string; onPrice: (v: string) => void; onCurrency: (v: string) => void }) {
  return (
    <div className="flex items-end gap-3">
      <Field label="Asking price" className="flex-1 min-w-0">
        {(id) => (
          <input id={id} type="number" min={0} inputMode="decimal" value={price} onChange={(e) => onPrice(e.target.value)} className="field" placeholder="Blank = price on request" />
        )}
      </Field>
      <select aria-label="Currency" value={currency} onChange={(e) => onCurrency(e.target.value)} className="field w-28">
        {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
  );
}
