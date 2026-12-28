import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BarChart3, CalendarClock, ChevronRight, Coins, Copy, Gem, Link2, PenTool, ReceiptText, Sparkles, Truck, Wrench, Repeat, BadgeCheck, CheckCircle2,
} from 'lucide-react';
import { Page, PageHeader, Section, Amount, EmptyState, Meter, RecordRow, IconTile, StatusBadge } from '@/components/system';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BlurFade } from '@/components/ui/blur-fade';
import { PvCoin } from '@/components/system/pv-coin';
import { RateTrendChart, CollectionChart, DiscountChart, BreakupPieChart, OrderValueChart } from '@/components/charts';
import { useStore } from '@/store';
import { useAuth } from '@/store/auth';
import { DAY, EXCHANGE_DAYS } from '@/store/actions';
import { rupees } from '@/lib/format';
import { formatDate, formatDateTime } from '@/lib/dates';
import { copyText, COPY_FAILED } from '@/lib/clipboard';

export const STEPS = ['confirmed', 'packed', 'shipped', 'delivered'];

const CARE = [
  { icon: Sparkles, title: 'Yearly cleaning', desc: 'Free cleaning and polishing once a year' },
  { icon: Wrench, title: 'Setting inspection', desc: 'Lifetime inspection of stone settings' },
  { icon: BadgeCheck, title: 'Purity testing', desc: 'Free, in store, in your presence' },
];
const ACTION = 'h-auto min-h-11 min-w-0 flex-col gap-1 py-2 text-xs has-[>svg]:px-1 sm:h-10 sm:min-h-0 sm:flex-row sm:gap-2 sm:text-sm sm:has-[>svg]:px-3.5';

export default function Dashboard() {
  const s = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const me = s.customers.find((c) => c.id === user.id);
  const orders = s.orders.filter((o) => o.customerId === me.id);
  const link = `${window.location.origin}/login?ref=${me.code}`;
  const active = orders.find((o) => o.status !== 'delivered');
  const step = active ? STEPS.indexOf(active.status) + 1 : 0;
  // Orders still inside the 7-day exchange period.
  const exchangeable = orders.filter((o) => Date.now() - Date.parse(o.createdAt) < EXCHANGE_DAYS * DAY);
  const estimate = s.estimates.find((e) => e.customerId === me.id && e.status === 'estimated');
  const copy = async (text, ok) => ((await copyText(text)) ? toast.success(ok) : toast.error(COPY_FAILED));

  return (
    <Page>
      <BlurFade>
        <PageHeader eyebrow="Overview" title="My account" />
        <div className="grid gap-5 lg:grid-cols-3">
          <section className="surface-hero relative flex min-w-0 flex-col overflow-hidden p-6 sm:p-8 lg:col-span-2" aria-labelledby="rate-heading">
            <PvCoin size={112} speed={14} glow className="pointer-events-none !absolute right-9 bottom-8 hidden sm:block" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <IconTile icon={Coins} tone="primary" className="size-10 rounded-xl border border-border-gold" />
                <p id="rate-heading" className="eyebrow">Today’s 22K gold rate · per gram</p>
              </div>
              <Badge variant="success" className="uppercase"><span className="size-1.5 rounded-full bg-success" aria-hidden="true" /> Sample rate</Badge>
            </div>
            <p className="num mt-6 font-display text-[1.875rem] leading-[1.05] font-medium tracking-[-0.025em] sm:text-[2.625rem]">{rupees(s.rates['22K'])}</p>
            <p className="mt-3 text-xs text-muted-foreground">Updated {formatDateTime(s.rateUpdatedAt)}</p>
            <div className="relative mt-auto grid grid-cols-3 gap-2 pt-7 sm:flex sm:flex-wrap sm:pt-9">
              <Button asChild className={ACTION}><Link to="/collections"><Gem aria-hidden="true" />Shop</Link></Button>
              <Button asChild variant="secondary" className={ACTION}><Link to="/custom-order"><PenTool aria-hidden="true" />Custom</Link></Button>
              <Button asChild variant="secondary" className={ACTION}><Link to="/orders"><ReceiptText aria-hidden="true" />Orders</Link></Button>
            </div>
          </section>

          <Section title="Your referral code" description="Share it with a friend. ₹500 off your next purchase." className="flex flex-col">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-inset px-3.5 py-3">
              <span className="min-w-0 truncate font-mono text-lg font-semibold">{me.code}</span>
              <Button size="sm" variant="soft" onClick={() => copy(me.code, 'Code copied')} className="h-11 sm:h-9"><Copy aria-hidden="true" />Copy</Button>
            </div>
            <div className="mt-4 border-t border-border pt-4">
              <p className="eyebrow mb-2 flex items-center gap-1.5"><Link2 className="size-3.5" aria-hidden="true" />Your referral link</p>
              <p className="font-mono text-xs break-all text-primary">{link}</p>
              <Button size="sm" variant="outline" className="mt-3 h-11 w-full sm:h-9 sm:w-auto lg:w-full" onClick={() => copy(link, 'Link copied')}><Copy aria-hidden="true" />Copy link</Button>
            </div>
          </Section>
        </div>
      </BlurFade>

      <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-6">
        {estimate && (
          <section className="surface flex flex-wrap items-center gap-3 p-4 sm:p-5">
            <IconTile icon={PenTool} tone="primary" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Your written estimate is ready</p>
              <p className="text-xs text-muted-foreground">{estimate.title} · {rupees(estimate.total)}. Work starts only after you confirm.</p>
            </div>
            <Button asChild size="sm"><Link to="/custom-order">Review estimate</Link></Button>
          </section>
        )}

        {exchangeable.length > 0 && (
          <section role="status" className="surface min-w-0 border-warning/40 bg-warning-soft p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <IconTile icon={CalendarClock} tone="warning" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Exchange window open</p>
                <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                  {exchangeable.map((o) => (
                    <li key={o.id}>{o.lines[0].name}: unworn exchange with invoice and tag until <span className="num font-semibold text-foreground">{formatDate(Date.parse(o.createdAt) + EXCHANGE_DAYS * DAY)}</span>.</li>
                  ))}
                </ul>
                <Button asChild size="sm" variant="outline" className="mt-3"><Link to="/exchange">Exchange details</Link></Button>
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <button type="button" onClick={() => navigate('/track')} className="surface group flex min-w-0 flex-col p-4 text-left transition-colors hover:border-border-strong hover:bg-elevated sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <IconTile icon={Truck} tone="primary" />
                <div className="min-w-0">
                  <p className="eyebrow">Order in progress</p>
                  <p className="mt-0.5 truncate text-sm font-semibold">{active ? active.lines[0].name : 'No open orders'}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {active && <Badge variant="neutral" className="capitalize">{active.status}</Badge>}
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
              </div>
            </div>
            <Meter className="mt-4" value={step} max={STEPS.length} label="Order progress" />
            <dl className="mt-4 grid grid-cols-2 gap-4">
              <div><dt className="eyebrow">Order</dt><dd className="num mt-0.5 text-sm font-semibold">{active?.id || '—'}</dd></div>
              <div className="text-right"><dt className="eyebrow">Order value</dt><dd className="num mt-0.5 text-sm font-semibold text-brand-sun">{active ? rupees(active.total) : '—'}</dd></div>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">Tap to see every step.</p>
          </button>

          <Section title={<span className="flex items-center gap-2"><Sparkles className="size-4 text-primary" aria-hidden="true" />Jewellery care</span>}>
            <ul className="space-y-2">
              {CARE.map((c) => (
                <li key={c.title} className="flex items-center gap-3 rounded-lg border border-border bg-elevated p-3">
                  <IconTile icon={c.icon} tone="primary" className="size-9 rounded-lg" />
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{c.title}</p><p className="text-xs text-muted-foreground">{c.desc}</p></div>
                  <CheckCircle2 className="size-4 shrink-0 text-success" role="img" aria-label="Included" />
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <Section title="Recent orders" actions={<Button asChild variant="ghost" size="sm" className="-my-1"><Link to="/orders">View all <ChevronRight aria-hidden="true" /></Link></Button>} contentClassName="p-0 sm:p-0 pt-2 sm:pt-2">
          {orders.length === 0 ? <EmptyState compact icon={ReceiptText} title="No orders yet" /> : (
            <ul className="divide-y divide-border">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id}>
                  <RecordRow onClick={() => navigate('/orders')} leading={<IconTile icon={o.status === 'delivered' ? Gem : Repeat} tone={o.status === 'delivered' ? 'success' : 'primary'} />}
                    title={o.lines.map((l) => l.name).join(', ')} subtitle={`${o.id} · ${formatDate(o.createdAt)}`}
                    trailing={<Amount className="text-sm">{rupees(o.total)}</Amount>} meta={<StatusBadge status={o.status === 'delivered' ? 'completed' : 'processing'} label={o.status} />} />
                </li>
              ))}
            </ul>
          )}
        </Section>

        <section aria-labelledby="analytics-heading">
          <div className="mb-3 flex items-center gap-2"><BarChart3 className="size-4 text-muted-foreground" aria-hidden="true" /><h2 id="analytics-heading" className="eyebrow">At a glance</h2></div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="min-w-0 [&>section]:h-full"><RateTrendChart /></div>
            <div className="min-w-0 [&>section]:h-full"><CollectionChart orders={orders} /></div>
            <div className="min-w-0 lg:col-span-2"><DiscountChart rewards={s.rewards.filter((r) => r.ownerId === me.id)} /></div>
            <div className="min-w-0 [&>section]:h-full"><BreakupPieChart orders={orders} /></div>
            <div className="min-w-0 [&>section]:h-full"><OrderValueChart orders={orders} /></div>
          </div>
        </section>
      </div>
    </Page>
  );
}
