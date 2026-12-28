import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Clock, RefreshCw } from 'lucide-react';
import { Page, PageHeader, Section, Field, NativeSelect, DataList, Notice } from '@/components/system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PriceBreakup } from '@/components/shop/parts';
import { useStore, dispatch } from '@/store';
import { useAuth, DEMO_OTP } from '@/store/auth';
import { priceBreakup, totalOf } from '@/store/pricing';
import { placeOrder, usableRewards, PRICE_LOCK_MINUTES } from '@/store/actions';
import { rupees } from '@/lib/format';

export default function Checkout() {
  const s = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lock, setLock] = useState(() => ({ at: Date.now(), rates: { ...s.rates } }));
  const [now, setNow] = useState(Date.now());
  const [f, setF] = useState({ payment: 'UPI', fulfilment: 'delivery', rewardId: '', otp: '' });
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  if (!s.cart.length && !done) return <Navigate to="/cart" replace />;
  const lines = s.cart.map((c) => {
    const p = s.products.find((x) => x.sku === c.sku);
    return { ...c, name: p.name, b: priceBreakup(p, lock.rates, s.settings.gstPercent) };
  });
  const left = Math.max(0, PRICE_LOCK_MINUTES * 60 - Math.floor((now - lock.at) / 1000));
  const rewards = usableRewards(s, user.id);
  const discount = rewards.find((r) => r.id === f.rewardId)?.amount || 0;
  const total = Math.max(0, totalOf(lines.map((l) => l.b)) - discount);

  const pay = (e) => {
    e.preventDefault();
    if (f.otp !== DEMO_OTP) return toast.error('Enter the correct OTP.');
    try {
      setDone(true);
      dispatch(placeOrder, { customerId: user.id, payment: f.payment, fulfilment: f.fulfilment, rewardId: f.rewardId, lockedRates: lock.rates, lockedAt: lock.at });
      toast.success('Order placed (demo). No money was taken.');
      return navigate('/orders');
    } catch (err) { setDone(false); return toast.error(err.message); }
  };

  return (
    <Page>
      <PageHeader eyebrow="Shopping" title="Checkout" back={{ to: '/cart', label: 'Back to cart' }} />
      <Notice tone={left ? 'info' : 'warning'} icon={Clock} className="mb-5" title={left ? `Price locked for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Price lock expired'}
        action={!left && <Button size="sm" onClick={() => setLock({ at: Date.now(), rates: { ...s.rates } })}><RefreshCw />Refresh price</Button>} />
      <form onSubmit={pay} className="grid gap-5 lg:grid-cols-2">
        <Section title="Price breakup">
          {lines.map((l) => <div key={l.stockId} className="mb-4"><p className="text-sm font-semibold">{l.name}</p><PriceBreakup breakup={l.b} /></div>)}
        </Section>
        <div className="space-y-5">
          <Section title="Delivery and payment">
            <div className="space-y-4">
              <Field label="Receive by" htmlFor="fulfilment"><NativeSelect id="fulfilment" value={f.fulfilment} onChange={set('fulfilment')}><option value="delivery">Insured delivery</option><option value="pickup">Store pickup</option></NativeSelect></Field>
              <Field label="Payment method" htmlFor="payment" hint="A licensed payment gateway will be connected later. No card details are collected."><NativeSelect id="payment" value={f.payment} onChange={set('payment')}><option>UPI</option><option>Card</option><option>Net banking</option></NativeSelect></Field>
              <Field label="Referral discount" htmlFor="reward"><NativeSelect id="reward" value={f.rewardId} onChange={set('rewardId')}><option value="">None</option>{rewards.map((r) => <option key={r.id} value={r.id}>{rupees(r.amount)} off ({r.id})</option>)}</NativeSelect></Field>
              <Field label="OTP verification" htmlFor="otp" hint={`Demo OTP: ${DEMO_OTP}`}><Input id="otp" inputMode="numeric" maxLength={6} value={f.otp} onChange={set('otp')} /></Field>
            </div>
          </Section>
          <Section title="Before you pay">
            <p className="text-sm text-muted-foreground">Unworn pieces can be exchanged within 7 days with invoice and tag. Refunds go to the original payment method. <Link to="/policies" className="underline">Read the policies</Link>.</p>
            <DataList className="mt-3" items={[discount > 0 && { label: 'Referral discount', value: `− ${rupees(discount)}` }, { label: 'Amount payable', value: rupees(total), num: true, className: 'text-lg' }]} />
            <Button type="submit" size="lg" className="mt-4 w-full" disabled={!left}>Pay {rupees(total)} (demo)</Button>
          </Section>
        </div>
      </form>
    </Page>
  );
}
