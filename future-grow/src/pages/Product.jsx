import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShoppingBag, PenTool } from 'lucide-react';
import { Page, PageHeader, Section, DataList, Field, NativeSelect, EmptyState } from '@/components/system';
import { Button } from '@/components/ui/button';
import { ProductArt, PriceBreakup, TrustStrip } from '@/components/shop/parts';
import { useStore, dispatch } from '@/store';
import { priceBreakup } from '@/store/pricing';
import { addToCart, availablePieces } from '@/store/actions';
import { grams } from '@/lib/format';

export default function Product() {
  const { sku } = useParams();
  const s = useStore();
  const navigate = useNavigate();
  const p = s.products.find((x) => x.sku === sku && x.published);
  const [size, setSize] = useState(p?.sizes[0]);
  if (!p) return <Page><EmptyState title="Product not found" action={<Button asChild><Link to="/collections">See collections</Link></Button>} /></Page>;
  const b = priceBreakup(p, s.rates, s.settings.gstPercent);
  const inCart = s.cart.filter((c) => c.sku === sku).length;
  const left = availablePieces(s, sku).length - inCart;
  const piece = availablePieces(s, sku)[0];
  const add = () => {
    try { dispatch(addToCart, sku, size); toast.success('Added to cart'); navigate('/cart'); } catch (e) { toast.error(e.message); }
  };
  return (
    <Page>
      <PageHeader eyebrow={sku} title={p.name} back={{ to: `/collections/${p.collection}`, label: 'Back to collection' }} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="surface p-3"><ProductArt kind={p.kind} /></div>
          <Section title="Details">
            <DataList columns={2} items={[
              { label: 'Purity', value: p.purity }, { label: 'Gross weight', value: grams(p.grossWt) },
              { label: 'Net gold weight', value: grams(p.netWt) }, { label: 'Stone', value: p.stoneType },
              { label: 'Occasion', value: p.occasion }, { label: 'HUID', value: piece ? `${piece.huid} (sample)` : '—' },
              p.diamond && { label: 'Carat', value: p.diamond.carat }, p.diamond && { label: 'Colour', value: p.diamond.colour },
              p.diamond && { label: 'Clarity', value: p.diamond.clarity }, p.diamond && { label: 'Cut', value: p.diamond.cut },
              p.diamond && { label: 'Certificate', value: p.diamond.certificate }, p.diamond && { label: 'Diamond origin', value: 'Natural' },
            ]} />
          </Section>
        </div>
        <div className="space-y-5">
          <Section title="Price breakup" description="At today’s sample rate. Locked for 15 minutes at checkout.">
            <PriceBreakup breakup={b} />
            <Field label="Size" htmlFor="size" className="mt-4">
              <NativeSelect id="size" value={size} onChange={(e) => setSize(e.target.value)}>{p.sizes.map((x) => <option key={x}>{x}</option>)}</NativeSelect>
            </Field>
            <Button size="lg" className="mt-4 w-full" disabled={left <= 0} onClick={add}><ShoppingBag />{left > 0 ? 'Add to cart' : inCart ? 'Already in your cart' : 'Sold out'}</Button>
            {p.collection === 'bridal' && <Button asChild variant="outline" className="mt-2 w-full"><Link to="/custom-order"><PenTool />Enquire about a custom version</Link></Button>}
            <p className="mt-3 text-xs text-muted-foreground">Cancellation and refunds: see <Link className="underline" to="/policies">policies</Link> before you pay.</p>
          </Section>
          <Section title="Trust and quality"><TrustStrip /></Section>
        </div>
      </div>
    </Page>
  );
}
