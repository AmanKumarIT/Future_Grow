import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Gem } from 'lucide-react';
import { Page, PageHeader, SegmentedControl, NativeSelect, EmptyState, Toolbar } from '@/components/system';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/shop/parts';
import { useStore } from '@/store';
import { priceBreakup } from '@/store/pricing';
import { COLLECTIONS } from '@/data/catalogue';

const PRICE = { any: [0, Infinity], a: [0, 50000], b: [50000, 150000], c: [150000, Infinity] };
const WEIGHT = { any: [0, Infinity], a: [0, 5], b: [5, 20], c: [20, Infinity] };
const EMPTY = { q: '', price: 'any', purity: '', weight: 'any', stoneType: '', gender: '', occasion: '' };

export default function Collections() {
  const { collectionId = 'all' } = useParams();
  const navigate = useNavigate();
  const s = useStore();
  const [f, setF] = useState(EMPTY);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  const values = (k) => [...new Set(s.products.map((p) => p[k]))];
  const list = s.products.filter((p) => {
    const total = priceBreakup(p, s.rates, s.settings.gstPercent).total;
    return p.published
      && (collectionId === 'all' || p.collection === collectionId)
      && `${p.name} ${p.sku}`.toLowerCase().includes(f.q.toLowerCase())
      && total >= PRICE[f.price][0] && total < PRICE[f.price][1]
      && p.netWt >= WEIGHT[f.weight][0] && p.netWt < WEIGHT[f.weight][1]
      && ['purity', 'stoneType', 'gender', 'occasion'].every((k) => !f[k] || p[k] === f[k]);
  });
  const select = (k, label, options) => (
    <NativeSelect aria-label={label} value={f[k]} onChange={set(k)} className="w-[calc(50%-0.3125rem)] sm:w-40">{options}</NativeSelect>
  );
  const anyOf = (k, label) => [<option key="" value="">{label}</option>, ...values(k).map((v) => <option key={v}>{v}</option>)];

  return (
    <Page>
      <PageHeader eyebrow="Jewellery" title="Collections" description="Prices follow the day’s gold rate. All items are sample data." />
      <SegmentedControl ariaLabel="Collection" className="mb-4" value={collectionId} onChange={(v) => navigate(v === 'all' ? '/collections' : `/collections/${v}`)}
        options={[{ value: 'all', label: 'All' }, ...COLLECTIONS.map((c) => ({ value: c.id, label: c.name }))]} />
      <Toolbar className="flex-row flex-wrap">
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input aria-label="Search" placeholder="Search name or code" className="pl-9" value={f.q} onChange={set('q')} />
        </div>
        {select('price', 'Price', [<option key="any" value="any">Any price</option>, <option key="a" value="a">Under ₹50,000</option>, <option key="b" value="b">₹50,000 – 1.5 lakh</option>, <option key="c" value="c">Above ₹1.5 lakh</option>])}
        {select('purity', 'Purity', anyOf('purity', 'Any purity'))}
        {select('weight', 'Weight', [<option key="any" value="any">Any weight</option>, <option key="a" value="a">Under 5 g</option>, <option key="b" value="b">5 – 20 g</option>, <option key="c" value="c">Above 20 g</option>])}
        {select('stoneType', 'Stone type', anyOf('stoneType', 'Any stone'))}
        {select('gender', 'Gender', anyOf('gender', 'Any gender'))}
        {select('occasion', 'Occasion', anyOf('occasion', 'Any occasion'))}
        <Button variant="ghost" onClick={() => setF(EMPTY)}>Clear</Button>
      </Toolbar>
      {list.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.sku} product={p} />)}</div>
      ) : <EmptyState icon={Gem} title="No pieces match these filters" />}
    </Page>
  );
}
