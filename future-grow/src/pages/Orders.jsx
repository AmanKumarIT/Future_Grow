import { useState } from 'react';
import { ReceiptText, FileText } from 'lucide-react';
import { Page, PageHeader, Section, SegmentedControl, EmptyState, RecordRow, IconTile, Amount, StatusBadge } from '@/components/system';
import { InvoiceDialog } from '@/components/shop/parts';
import { useStore } from '@/store';
import { useAuth } from '@/store/auth';
import { rupees } from '@/lib/format';
import { formatDate } from '@/lib/dates';

export default function Orders() {
  const s = useStore();
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(null);
  const list = s.orders.filter((o) => o.customerId === user.id && (tab === 'all' || (tab === 'delivered') === (o.status === 'delivered')));
  return (
    <Page>
      <PageHeader eyebrow="Overview" title="Orders & invoices" description="Tap an order to see its GST invoice and certificates." />
      <SegmentedControl className="mb-4" ariaLabel="Order filter" value={tab} onChange={setTab} options={[{ value: 'all', label: 'All' }, { value: 'open', label: 'In progress' }, { value: 'delivered', label: 'Delivered' }]} />
      <Section contentClassName="p-0 sm:p-0">
        {!list.length ? <EmptyState icon={ReceiptText} title="No orders here" /> : (
          <ul className="divide-y divide-border">
            {list.map((o) => (
              <li key={o.id}>
                <RecordRow onClick={() => setOpen(o)} leading={<IconTile icon={FileText} tone="primary" />} title={o.lines.map((l) => l.name).join(', ')} subtitle={`${o.id} · ${formatDate(o.createdAt)} · ${o.payment}`}
                  trailing={<Amount>{rupees(o.total)}</Amount>} meta={<StatusBadge status={o.status === 'delivered' ? 'completed' : 'processing'} label={o.status} />} />
              </li>
            ))}
          </ul>
        )}
      </Section>
      <InvoiceDialog order={open} onClose={() => setOpen(null)} />
    </Page>
  );
}
