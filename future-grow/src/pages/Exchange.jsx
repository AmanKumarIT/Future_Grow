import toast from 'react-hot-toast';
import { Page, PageHeader, Section, Field, NativeSelect, RecordRow, StatusBadge, EmptyState, IconTile } from '@/components/system';
import { Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@/components/shop/parts';
import { PolicyTable } from './Info';
import { useStore, dispatch } from '@/store';
import { useAuth } from '@/store/auth';
import { createRequest } from '@/store/actions';
import { formatDate } from '@/lib/dates';

export default function Exchange() {
  const s = useStore();
  const { user } = useAuth();
  const orders = s.orders.filter((o) => o.customerId === user.id && o.status === 'delivered');
  const mine = s.requests.filter((r) => r.customerId === user.id);
  const { values, bind, reset } = useForm({ type: 'exchange', orderId: '', note: '' });
  const submit = (e) => {
    e.preventDefault();
    if (!values.orderId) return toast.error('Choose an order.');
    try { dispatch(createRequest, { customerId: user.id, ...values }); reset(); return toast.success('Request sent (demo). Valuation is done in store.'); }
    catch (err) { return toast.error(err.message); }
  };
  return (
    <Page>
      <PageHeader eyebrow="Customer care" title="Exchange & buy-back" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="New enquiry">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Request type" htmlFor="type"><NativeSelect {...bind('type')}><option value="exchange">Exchange</option><option value="buy-back">Buy-back</option></NativeSelect></Field>
            <Field label="Order" htmlFor="orderId"><NativeSelect {...bind('orderId')}><option value="">Choose a delivered order</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.lines[0].name}</option>)}</NativeSelect></Field>
            <Field label="Notes" htmlFor="note" optional><Textarea {...bind('note')} /></Field>
            <Button type="submit" className="w-full">Send enquiry</Button>
          </form>
        </Section>
        <Section title="Your requests" contentClassName="p-0 sm:p-0 pt-2 sm:pt-2">
          {!mine.length ? <EmptyState compact icon={Repeat} title="No requests yet" /> : (
            <ul className="divide-y divide-border">{mine.map((r) => <li key={r.id}><RecordRow leading={<IconTile icon={Repeat} tone="primary" />} title={`${r.type} · ${r.orderId}`} subtitle={`${r.id} · ${formatDate(r.createdAt)}`} trailing={<StatusBadge status={r.status} />} /></li>)}</ul>
          )}
        </Section>
      </div>
      <div className="mt-5"><PolicyTable /></div>
    </Page>
  );
}
