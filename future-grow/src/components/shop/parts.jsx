import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { DataList, Amount } from '@/components/system';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useStore } from '@/store';
import { priceBreakup } from '@/store/pricing';
import { availablePieces } from '@/store/actions';
import { rupees, grams } from '@/lib/format';
import { formatDateTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

const SHAPES = {
  necklace: <><path d="M40 30c0 55 25 80 60 80s60-25 60-80" /><circle cx="100" cy="122" r="12" /></>,
  bangle: <><ellipse cx="100" cy="80" rx="58" ry="42" /><ellipse cx="100" cy="80" rx="46" ry="31" /></>,
  ring: <><circle cx="100" cy="92" r="40" /><path d="M84 46l16-20 16 20-16 12z" /></>,
  earring: <><circle cx="68" cy="56" r="9" /><path d="M68 65v26" /><circle cx="68" cy="104" r="13" /><circle cx="132" cy="56" r="9" /><path d="M132 65v26" /><circle cx="132" cy="104" r="13" /></>,
  pendant: <><path d="M55 22l45 55 45-55" /><path d="M100 77l22 28-22 30-22-30z" /></>,
  coin: <><circle cx="100" cy="80" r="52" /><circle cx="100" cy="80" r="40" /><text x="100" y="91" textAnchor="middle" fontSize="30" fill="currentColor" stroke="none">FG</text></>,
  bar: <><path d="M62 35h76l14 90H48z" /><text x="100" y="92" textAnchor="middle" fontSize="28" fill="currentColor" stroke="none">FG</text></>,
};

/** Drawn placeholder until real product photography is supplied. */
export function ProductArt({ kind, className }) {
  return (
    <div className={cn('relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-lg bg-[var(--brand-accent)]/45 text-primary', className)}>
      <svg viewBox="0 0 200 160" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {SHAPES[kind] || SHAPES.ring}
      </svg>
      <span className="absolute right-2 bottom-1.5 text-2xs font-medium text-primary/70">Illustration</span>
    </div>
  );
}

export function ProductCard({ product }) {
  const s = useStore();
  const b = priceBreakup(product, s.rates, s.settings.gstPercent);
  const left = availablePieces(s, product.sku).length;
  return (
    <Link to={`/product/${product.sku}`} className="surface group flex min-w-0 flex-col gap-3 p-3 transition-colors hover:border-border-gold">
      <ProductArt kind={product.kind} />
      <div className="min-w-0 px-1 pb-1">
        <p className="eyebrow truncate">{product.purity} · {grams(product.netWt)}</p>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold text-foreground">{product.name}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <Amount className="text-base">{rupees(b.total)}</Amount>
          <Badge variant={left ? 'success' : 'neutral'}>{left ? 'In stock' : 'Sold out'}</Badge>
        </div>
      </div>
    </Link>
  );
}

export function PriceBreakup({ breakup: b }) {
  return (
    <DataList
      items={[
        { label: `Gold value (${grams(b.netWt)} × ${rupees(b.rate)})`, value: rupees(b.goldValue), num: true },
        { label: 'Diamond / stone value', value: rupees(b.stoneValue), num: true },
        { label: 'Making and polishing', value: rupees(b.making), num: true },
        { label: `GST (${b.gstPercent}%, sample rate)`, value: rupees(b.gst), num: true },
        { label: <strong className="text-foreground">Total</strong>, value: rupees(b.total), num: true, className: 'text-base !font-semibold' },
      ]}
    />
  );
}

export function InvoiceDialog({ order, onClose }) {
  const s = useStore();
  const customer = s.customers.find((c) => c.id === order?.customerId);
  return (
    <Dialog open={!!order} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        {order && (
          <div data-print className="space-y-4">
            <DialogHeader>
              <DialogTitle>Invoice {order.invoiceNo}</DialogTitle>
              <DialogDescription>
                Sample GST invoice · {formatDateTime(order.createdAt)} · {customer?.name}. FUTURE GROW legal name, address and GSTIN: to be added.
              </DialogDescription>
            </DialogHeader>
            {order.lines.map((l) => (
              <div key={l.stockId} className="rounded-xl border border-border p-3.5">
                <p className="text-sm font-semibold">{l.name}</p>
                <p className="text-xs text-muted-foreground">
                  {l.sku} · {l.breakup.purity} · HUID {l.huid}{l.stoneType === 'Natural diamond' ? ' · Diamond: natural' : ''}
                </p>
                <PriceBreakup breakup={l.breakup} />
              </div>
            ))}
            <DataList items={[
              order.discount > 0 && { label: 'Referral discount', value: `− ${rupees(order.discount)}`, num: true },
              { label: 'Paid', value: rupees(order.total), num: true },
              { label: 'Method', value: order.payment },
            ]} />
            <Button variant="outline" onClick={() => window.print()} className="w-full">Print or save as PDF</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function TrustStrip() {
  const points = ['BIS mark, purity and 6-digit HUID on every hallmarked piece', 'Full price breakup before you pay', 'Free in-store purity testing in your presence', 'GST invoice with every sale'];
  return (
    <ul className="space-y-2">
      {points.map((p) => (
        <li key={p} className="flex items-start gap-2.5 rounded-lg border border-border bg-elevated p-3 text-xs">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /> {p}
        </li>
      ))}
    </ul>
  );
}

export function Disclaimers() {
  return (
    <footer className="mx-auto max-w-6xl px-5 pb-6 text-2xs leading-relaxed text-subtle-foreground sm:px-8 lg:px-10">
      <div className="hairline-gold mb-4" />
      <p>All prices are at prevailing rates. Nothing on this site is an offer of any investment, deposit, return or income scheme.</p>
      <p className="mt-1">FUTURE GROW does not run cashback-on-investment, level income or chain schemes. Anyone offered one in its name should report it in writing.</p>
      <p className="mt-2 font-semibold">Demo build: all products, prices, people and orders are sample data. No payment is taken.</p>
    </footer>
  );
}

/** Small controlled-form helper. */
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const bind = (name) => ({ name, id: name, value: values[name], onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })) });
  return { values, bind, reset: () => setValues(initial), setValues };
}
