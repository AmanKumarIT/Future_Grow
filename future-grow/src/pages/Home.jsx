import { Link } from 'react-router-dom';
import { ArrowRight, Gem, PenTool, BadgeCheck } from 'lucide-react';
import { Page, Section } from '@/components/system';
import { Button } from '@/components/ui/button';
import { PvCoin } from '@/components/system/pv-coin';
import { ProductCard, TrustStrip } from '@/components/shop/parts';
import { useStore } from '@/store';
import { COLLECTIONS } from '@/data/catalogue';
import { rupees } from '@/lib/format';
import { formatDateTime } from '@/lib/dates';

export default function Home() {
  const s = useStore();
  const featured = ['FG-BR-001', 'FG-DI-001', 'FG-ME-001', 'FG-GI-001'].map((sku) => s.products.find((p) => p.sku === sku && p.published)).filter(Boolean);
  return (
    <Page>
      <section className="surface-hero relative overflow-hidden p-6 sm:p-10">
        <PvCoin size={150} speed={16} glow className="pointer-events-none !absolute top-10 right-10 hidden md:block" />
        <p className="eyebrow !text-primary">FUTURE GROW · Gold & diamond jewellery</p>
        <h1 className="mt-3 max-w-xl font-display text-[2rem] leading-[1.1] font-medium tracking-[-0.025em] sm:text-[2.75rem]">Crafted with Trust. Priced with Transparency.</h1>
        <p className="mt-4 max-w-lg text-sm text-muted-foreground">See purity, weight, stone details and the full price breakup before you buy.</p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button asChild><Link to="/collections"><Gem />Shop collections</Link></Button>
          <Button asChild variant="secondary"><Link to="/custom-order"><PenTool />Bridal & custom enquiry</Link></Button>
          <Button asChild variant="secondary"><Link to="/verify"><BadgeCheck />Verify jewellery</Link></Button>
        </div>
        <p className="num mt-6 text-xs text-muted-foreground">22K: {rupees(s.rates['22K'])}/g · 18K: {rupees(s.rates['18K'])}/g · sample rates, updated {formatDateTime(s.rateUpdatedAt)}</p>
      </section>

      <div className="mt-6 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COLLECTIONS.map((c) => (
            <Link key={c.id} to={`/collections/${c.id}`} className="surface group flex flex-col gap-2 p-5 transition-colors hover:border-border-gold hover:bg-elevated">
              <p className="font-display text-lg font-medium">{c.name}</p>
              <p className="flex-1 text-xs text-muted-foreground">{c.blurb}</p>
              <span className="flex items-center gap-1 text-xs font-semibold text-primary">Explore <ArrowRight className="size-3.5" /></span>
            </Link>
          ))}
        </div>
        <Section plain title="Featured pieces">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.sku} product={p} />)}</div>
        </Section>
        <Section title="Why buy from FUTURE GROW"><TrustStrip /></Section>
      </div>
    </Page>
  );
}
