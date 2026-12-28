import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2 } from 'lucide-react';
import { Page, PageHeader, Section, EmptyState, RecordRow, Amount } from '@/components/system';
import { Button } from '@/components/ui/button';
import { ProductArt } from '@/components/shop/parts';
import { useStore, dispatch } from '@/store';
import { priceBreakup, totalOf } from '@/store/pricing';
import { removeFromCart } from '@/store/actions';
import { rupees } from '@/lib/format';

export default function Cart() {
  const s = useStore();
  const navigate = useNavigate();
  const items = s.cart.map((c) => {
    const p = s.products.find((x) => x.sku === c.sku);
    return { ...c, p, b: priceBreakup(p, s.rates, s.settings.gstPercent) };
  });
  return (
    <Page>
      <PageHeader eyebrow="Shopping" title="Cart" />
      {!items.length ? <EmptyState icon={ShoppingBag} title="Your cart is empty" action={<Button asChild><Link to="/collections">Browse collections</Link></Button>} /> : (
        <div className="grid gap-5 lg:grid-cols-3">
          <Section title="Your pieces" className="lg:col-span-2" contentClassName="p-0 sm:p-0 pt-2 sm:pt-2">
            <ul className="divide-y divide-border">
              {items.map((i) => (
                <li key={i.stockId} className="flex items-center">
                  <RecordRow leading={<ProductArt kind={i.p.kind} className="w-20 shrink-0 [&>span]:hidden" />} title={i.p.name} subtitle={`${i.p.purity} · size ${i.size}`} trailing={<Amount>{rupees(i.b.total)}</Amount>} />
                  <Button variant="ghost" size="icon" className="mr-3" aria-label={`Remove ${i.p.name}`} onClick={() => dispatch(removeFromCart, i.stockId)}><Trash2 /></Button>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Summary">
            <p className="eyebrow">Total incl. GST</p>
            <p className="num mt-2 font-display text-3xl">{rupees(totalOf(items.map((i) => i.b)))}</p>
            <Button size="lg" className="mt-5 w-full" onClick={() => navigate('/checkout')}>Proceed to checkout</Button>
          </Section>
        </div>
      )}
    </Page>
  );
}
