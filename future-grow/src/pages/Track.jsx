import { Truck } from 'lucide-react';
import { Page, PageHeader, Section, Meter, EmptyState, IconTile, DataList } from '@/components/system';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/store';
import { useAuth } from '@/store/auth';
import { rupees } from '@/lib/format';
import { formatDate } from '@/lib/dates';
import { STEPS } from './Dashboard';

export default function Track() {
  const s = useStore();
  const { user } = useAuth();
  const orders = s.orders.filter((o) => o.customerId === user.id);
  return (
    <Page>
      <PageHeader eyebrow="Jewellery" title="Track orders" description="Each order moves through confirmed, packed, shipped and delivered." />
      {!orders.length && <EmptyState icon={Truck} title="No orders to track" />}
      <div className="grid gap-5 lg:grid-cols-2">
        {orders.map((o) => {
          const step = STEPS.indexOf(o.status) + 1;
          return (
            <Section key={o.id}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3"><IconTile icon={Truck} tone="primary" /><div className="min-w-0"><p className="eyebrow">{o.id}</p><p className="truncate text-sm font-semibold">{o.lines[0].name}</p></div></div>
                <Badge variant={step === 4 ? 'success' : 'neutral'} className="capitalize">{o.status}</Badge>
              </div>
              <Meter className="mt-4" value={step} max={4} tone={step === 4 ? 'success' : 'primary'} label="Order progress" />
              <ol className="mt-2 grid grid-cols-4 text-2xs capitalize">{STEPS.map((x, i) => <li key={x} className={i < step ? 'font-semibold text-foreground' : 'text-subtle-foreground'}>{x}</li>)}</ol>
              <DataList className="mt-3" items={[{ label: 'Ordered', value: formatDate(o.createdAt) }, { label: 'Receive by', value: o.fulfilment === 'pickup' ? 'Store pickup' : 'Insured delivery' }, { label: 'Value', value: rupees(o.total), num: true }]} />
            </Section>
          );
        })}
      </div>
    </Page>
  );
}
