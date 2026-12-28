import { useState } from 'react';
import toast from 'react-hot-toast';
import { ClipboardList, Coins, Download, IndianRupee, MessageSquareWarning, Package } from 'lucide-react';
import { Page, PageHeader, Section, StatCard, StatusBadge, Field, NativeSelect, DataList, EmptyState } from '@/components/system';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import ConfirmDialog from '@/components/system/confirm-dialog';
import { InvoiceDialog, useForm } from '@/components/shop/parts';
import { RateTrendChart, CollectionChart, OrderValueChart, BreakupPieChart } from '@/components/charts';
import { useStore, dispatch } from '@/store';
import { useAuth } from '@/store/auth';
import { priceBreakup } from '@/store/pricing';
import { availablePieces, grievanceDeadlines, patchEstimate, setOrderStatus, setRates, setRequestStatus, updateGrievance } from '@/store/actions';
import { rupees } from '@/lib/format';
import { formatDate, formatDateTime } from '@/lib/dates';

function Shell({ title, description, eyebrow = 'Admin', actions, children }) {
  return <Page width="wide"><PageHeader eyebrow={eyebrow} title={title} description={description} actions={actions} /><div className="space-y-5">{children}</div></Page>;
}

/** head: column titles. rows: arrays of cells, the first cell used as the key. */
function Grid({ title, head, rows }) {
  return (
    <Section title={title}>
      {!rows.length ? <EmptyState compact title="Nothing here yet" /> : (
        <Table>
          <TableHeader><TableRow>{head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{rows.map((r, i) => <TableRow key={typeof r[0] === 'string' ? r[0] : i}>{r.map((c, j) => <TableCell key={j}>{c}</TableCell>)}</TableRow>)}</TableBody>
        </Table>
      )}
    </Section>
  );
}

const StatusSelect = ({ value, options, onChange, label }) => (
  <NativeSelect aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="min-w-36 capitalize">
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </NativeSelect>
);
const nameOf = (s, id) => s.customers.find((c) => c.id === id)?.name || id;
const useRole = () => useAuth().user.staffRole;

export function Overview() {
  const s = useStore();
  const role = useRole();
  return (
    <Shell title="Dashboard" description={`Signed in as ${role}. Sample data.`}>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Order value" value={rupees(s.orders.reduce((n, o) => n + o.total, 0))} icon={IndianRupee} emphasis />
        <StatCard label="Open orders" value={s.orders.filter((o) => o.status !== 'delivered').length} icon={ClipboardList} />
        <StatCard label="Open complaints" value={s.grievances.filter((g) => g.status !== 'completed').length} icon={MessageSquareWarning} tone="warning" />
        <StatCard label="Pieces in stock" value={s.stock.filter((x) => x.status === 'available').length} icon={Package} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2"><OrderValueChart orders={s.orders} /><RateTrendChart /></div>
      <Grid title="Recent activity" head={['Time', 'By', 'Action']} rows={s.audit.slice(0, 8).map((a) => [formatDateTime(a.at), a.by, a.action])} />
    </Shell>
  );
}

export function Orders() {
  const s = useStore();
  const role = useRole();
  const [draft, setDraft] = useState({});
  const send = (id) => {
    const d = draft[id] || {};
    const [weight, making, total, advance] = [d.weight, d.making, d.total, d.advance].map(Number);
    if (![weight, making, total, advance].every((v) => v > 0) || advance > total) return toast.error('Enter all four amounts; the advance cannot exceed the total.');
    dispatch(patchEstimate, id, { weight, making, total, advance, stones: d.stones || 'None', note: 'Billed on actual net weight.', status: 'estimated' }, role);
    return toast.success('Written estimate sent');
  };
  const input = (id, key, label) => <Input aria-label={label} placeholder={label} value={draft[id]?.[key] || ''} onChange={(e) => setDraft((v) => ({ ...v, [id]: { ...v[id], [key]: e.target.value } }))} />;
  return (
    <Shell title="Orders & estimates">
      <Grid title="Orders" head={['Order', 'Customer', 'Items', 'Total', 'Status']} rows={s.orders.map((o) => [o.id, nameOf(s, o.customerId), o.lines.map((l) => l.name).join(', '), rupees(o.total),
        <StatusSelect label={`Status of ${o.id}`} value={o.status} options={['confirmed', 'packed', 'shipped', 'delivered']} onChange={(v) => dispatch(setOrderStatus, o.id, v, role)} />])} />
      {s.estimates.map((e) => (
        <Section key={e.id} title={`${e.id} · ${e.title}`} description={`${nameOf(s, e.customerId)} · ${e.purity} · ${e.fileName}`} actions={<StatusBadge status={e.status === 'approved' ? 'approved' : 'pending'} label={e.status} />}>
          {e.status === 'submitted' ? (
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {input(e.id, 'weight', 'Weight (g)')}{input(e.id, 'stones', 'Stones')}{input(e.id, 'making', 'Making ₹')}{input(e.id, 'total', 'Total ₹')}{input(e.id, 'advance', 'Advance ₹')}
              <Button onClick={() => send(e.id)}>Send estimate</Button>
            </div>
          ) : <p className="text-sm text-muted-foreground">Estimate {rupees(e.total)}, advance {rupees(e.advance)}.</p>}
        </Section>
      ))}
    </Shell>
  );
}

export function Requests() {
  const s = useStore();
  const role = useRole();
  return (
    <Shell title="Exchange & buy-back" description="Value each piece in store before approving.">
      <Grid head={['Request', 'Type', 'Customer', 'Order', 'Raised', 'Status']} rows={s.requests.map((r) => [r.id, r.type, nameOf(s, r.customerId), r.orderId, formatDate(r.createdAt),
        <StatusSelect label={`Status of ${r.id}`} value={r.status} options={['submitted', 'review', 'approved', 'rejected', 'completed']} onChange={(v) => dispatch(setRequestStatus, r.id, v, role)} />])} />
    </Shell>
  );
}

export function Customers() {
  const s = useStore();
  return (
    <Shell title="Customers">
      <Grid head={['Name', 'Mobile', 'Orders', 'Spent', 'Referred by']} rows={s.customers.map((c) => {
        const o = s.orders.filter((x) => x.customerId === c.id);
        return [c.name, c.phone, o.length, rupees(o.reduce((n, x) => n + x.total, 0)), c.referredBy ? nameOf(s, c.referredBy) : '—'];
      })} />
    </Shell>
  );
}

export function Catalogue() {
  const s = useStore();
  const role = useRole();
  const edit = (sku, patch) => dispatch((st) => ({ ...st, products: st.products.map((p) => (p.sku === sku ? { ...p, ...patch } : p)) }));
  const addPiece = (sku) => {
    const huid = `N${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    dispatch((st) => ({ ...st, stock: [...st.stock, { id: `${sku}-${huid}`, sku, huid, status: 'available' }], audit: [{ at: new Date().toISOString(), by: role, action: `Stock added for ${sku} (sample HUID ${huid})` }, ...st.audit] }));
    toast.success(`Added with sample HUID ${huid}`);
  };
  return (
    <Shell title="Products & stock" description="Each physical piece is its own stock item.">
      <Grid head={['SKU', 'Name', 'Purity', 'Net g', 'Price today', 'In stock', 'Published', 'Stock']} rows={s.products.map((p) => [p.sku, p.name, p.purity, p.netWt, rupees(priceBreakup(p, s.rates, s.settings.gstPercent).total), availablePieces(s, p.sku).length,
        <Switch aria-label={`Publish ${p.name}`} checked={p.published} onCheckedChange={(v) => edit(p.sku, { published: v })} />,
        <Button size="sm" variant="outline" onClick={() => addPiece(p.sku)}>Add piece</Button>])} />
      <Grid title="Individual pieces" head={['Stock ID', 'HUID (sample)', 'Status']} rows={s.stock.map((x) => [x.id, x.huid, <StatusBadge status={x.status === 'available' ? 'active' : 'closed'} label={x.status} />])} />
    </Shell>
  );
}

export function Grievances() {
  const s = useStore();
  const role = useRole();
  return (
    <Shell title="Grievances" description="Acknowledge within 48 hours; resolve within one month.">
      <Grid head={['Reference', 'Customer', 'Subject', 'Acknowledge by', 'Resolve by', 'Status']} rows={s.grievances.map((g) => {
        const d = grievanceDeadlines(g);
        const late = g.status !== 'completed' && (Date.now() > d.resolveBy || (!g.acknowledgedAt && Date.now() > d.acknowledgeBy));
        return [g.id, nameOf(s, g.customerId), g.subject, g.acknowledgedAt ? 'Acknowledged' : formatDateTime(d.acknowledgeBy), <span className={late ? 'font-semibold text-danger' : ''}>{formatDate(d.resolveBy)}{late ? ' · overdue' : ''}</span>,
          <StatusSelect label={`Status of ${g.id}`} value={g.status} options={['submitted', 'processing', 'completed']} onChange={(v) => dispatch(updateGrievance, g.id, v, '', role)} />];
      })} />
    </Shell>
  );
}

export function GoldRateAdmin() {
  const s = useStore();
  const role = useRole();
  const { values, bind } = useForm(s.rates);
  const [confirm, setConfirm] = useState(false);
  const save = () => {
    try { dispatch(setRates, values, role); toast.success('Rates updated. Prices have changed across the store.'); } catch (e) { toast.error(e.message); }
    setConfirm(false);
  };
  return (
    <Shell title="Gold rate" eyebrow="Accounts" description={`Last updated ${formatDateTime(s.rateUpdatedAt)}. Source: to be confirmed.`}>
      <Section title="Today’s rate per gram">
        <div className="grid gap-4 sm:grid-cols-4">{Object.keys(s.rates).map((k) => <Field key={k} label={`${k} (₹)`} htmlFor={k}><Input type="number" min="1" {...bind(k)} /></Field>)}</div>
        <Button className="mt-4" onClick={() => setConfirm(true)}><Coins />Publish rates</Button>
      </Section>
      <Grid title="Change log" head={['Time', 'By', '24K', '22K', '18K', '14K']} rows={[...s.rateHistory].reverse().map((r) => [formatDateTime(r.at), r.by, ...['24K', '22K', '18K', '14K'].map((k) => rupees(r.rates[k]))])} />
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Publish these rates?" description="Every product price will change straight away." onConfirm={save} confirmLabel="Publish" />
    </Shell>
  );
}

export function Invoices() {
  const s = useStore();
  const [open, setOpen] = useState(null);
  return (
    <Shell title="Invoices & refunds" eyebrow="Accounts" description="Refunds go to the original payment method and need a connected payment gateway.">
      <Grid head={['Invoice', 'Order', 'Date', 'Customer', 'Method', 'Amount', '']} rows={s.orders.map((o) => [o.invoiceNo, o.id, formatDate(o.createdAt), nameOf(s, o.customerId), o.payment, rupees(o.total), <Button size="sm" variant="outline" onClick={() => setOpen(o)}>View</Button>])} />
      <InvoiceDialog order={open} onClose={() => setOpen(null)} />
    </Shell>
  );
}

/** Quote every cell and defuse spreadsheet formulas typed by users. */
function downloadCsv(name, rows) {
  const cell = (v) => { const t = String(v ?? ''); return `"${(/^[=+\-@]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
}

export function Exports() {
  const s = useStore();
  const reports = {
    'orders.csv': [['Order', 'Invoice', 'Date', 'Customer', 'Total'], ...s.orders.map((o) => [o.id, o.invoiceNo, formatDate(o.createdAt), nameOf(s, o.customerId), o.total])],
    'stock.csv': [['Stock ID', 'SKU', 'HUID', 'Status'], ...s.stock.map((x) => [x.id, x.sku, x.huid, x.status])],
    'grievances.csv': [['Reference', 'Customer', 'Subject', 'Status'], ...s.grievances.map((g) => [g.id, nameOf(s, g.customerId), g.subject, g.status])],
  };
  return (
    <Shell title="Download reports" description="CSV files of the sample data.">
      <div className="grid gap-4 sm:grid-cols-3">{Object.entries(reports).map(([name, rows]) => <StatCard key={name} label={name} value={`${rows.length - 1} rows`} icon={Download} footer={<Button size="sm" onClick={() => downloadCsv(name, rows)}>Download</Button>} />)}</div>
    </Shell>
  );
}

export function Analytics() {
  const s = useStore();
  const returns = s.requests.length;
  return (
    <Shell title="Analytics" description="The success measures from the product plan. Targets are still to be set.">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Orders" value={s.orders.length} />
        <StatCard label="Enquiries approved" value={`${s.estimates.filter((e) => e.status === 'approved').length} of ${s.estimates.length}`} />
        <StatCard label="Repeat customers" value={s.customers.filter((c) => s.orders.filter((o) => o.customerId === c.id).length > 1).length} />
        <StatCard label="Exchange / buy-back requests" value={returns} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2"><CollectionChart orders={s.orders} title="Sales by collection" /><OrderValueChart orders={s.orders} title="Sales by month" /><BreakupPieChart orders={s.orders} /></div>
    </Shell>
  );
}

export function Announcements() {
  const s = useStore();
  const { values, bind } = useForm(s.announcement);
  const save = (patch) => { dispatch((st) => ({ ...st, announcement: { ...st.announcement, ...patch } })); toast.success('Saved'); };
  return (
    <Shell title="Announcements" description="A popup shown to signed-in customers once per session.">
      <Section>
        <div className="max-w-xl space-y-4">
          <Field label="Title" htmlFor="title"><Input {...bind('title')} /></Field>
          <Field label="Message" htmlFor="text"><Input {...bind('text')} /></Field>
          <label className="flex items-center gap-3 text-sm"><Switch checked={s.announcement.active} onCheckedChange={(v) => save({ active: v })} />Show to customers</label>
          <Button onClick={() => save({ title: values.title, text: values.text })}>Save</Button>
        </div>
      </Section>
    </Shell>
  );
}

export function Staff() {
  return (
    <Shell title="Staff roles" description="Access by role. Real accounts need the server.">
      <Grid head={['Role', 'Access']} rows={[['Owner', 'Everything, including staff roles and policy settings'], ['Catalogue staff', 'Products, images and stock'], ['Sales staff', 'Orders, estimates, exchange and buy-back requests'], ['Accounts', 'Gold rate, invoices, refunds and exports'], ['Grievance officer', 'Complaints and their history']]} />
    </Shell>
  );
}

export function PolicySettings() {
  const s = useStore();
  const role = useRole();
  const { values, bind } = useForm({ gstPercent: s.settings.gstPercent, buybackDeductionPercent: s.settings.buybackDeductionPercent ?? '', certificateAboveCarat: s.settings.certificateAboveCarat ?? '' });
  const save = () => {
    const num = (v) => (v === '' ? null : Number(v));
    const next = { gstPercent: Number(values.gstPercent), buybackDeductionPercent: num(values.buybackDeductionPercent), certificateAboveCarat: num(values.certificateAboveCarat) };
    if (Object.values(next).some((v) => v != null && !(v >= 0 && v <= 100))) return toast.error('Enter values between 0 and 100.');
    dispatch((st) => ({ ...st, settings: next, audit: [{ at: new Date().toISOString(), by: role, action: 'Policy settings changed' }, ...st.audit] }));
    return toast.success('Saved');
  };
  return (
    <Shell title="Policy settings" description="Confirm these with your chartered accountant and advocate.">
      <Section>
        <div className="max-w-xl space-y-4">
          <Field label="GST (%)" htmlFor="gstPercent" hint="Sample value"><Input type="number" {...bind('gstPercent')} /></Field>
          <Field label="Buy-back deduction (%)" htmlFor="buybackDeductionPercent" hint="Blank in the plan"><Input type="number" {...bind('buybackDeductionPercent')} /></Field>
          <Field label="Diamond certificate required above (carat)" htmlFor="certificateAboveCarat" hint="Blank in the plan"><Input type="number" step="0.01" {...bind('certificateAboveCarat')} /></Field>
          <Button onClick={save}>Save settings</Button>
        </div>
      </Section>
      <Section title="Still to be supplied"><DataList items={['Sales targets', 'Target locations', 'Gold rate source', 'Custom order cancellation terms', 'Business details'].map((label) => ({ label, value: 'To be added' }))} /></Section>
    </Shell>
  );
}
