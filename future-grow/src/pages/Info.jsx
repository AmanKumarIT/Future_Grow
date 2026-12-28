import toast from 'react-hot-toast';
import { Page, PageHeader, Section, DataList, Field } from '@/components/system';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TrustStrip, useForm } from '@/components/shop/parts';
import { useStore, dispatch, resetDemo } from '@/store';
import { useAuth } from '@/store/auth';

export function PolicyTable() {
  const { settings } = useStore();
  const deduction = settings.buybackDeductionPercent == null ? 'a deduction to be confirmed' : `a ${settings.buybackDeductionPercent}% deduction`;
  return (
    <Section title="Exchange and buy-back terms">
      <Table>
        <TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Exchange</TableHead><TableHead>Buy-back</TableHead></TableRow></TableHeader>
        <TableBody>
          {[['Gold jewellery', '100% of gold value at the day’s rate', `Gold value at the day’s rate, less ${deduction}`], ['Diamond jewellery', 'Diamond value as per prevailing price list', 'As per prevailing buy-back price list'], ['Making charges', 'Not refundable', 'Not refundable']].map((r) => (
            <TableRow key={r[0]}>{r.map((c, i) => <TableCell key={i} className="whitespace-normal">{c}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-3 text-xs text-muted-foreground">Buy-back prices move with the market and may be higher or lower than the purchase price. No value, return or appreciation is promised.</p>
    </Section>
  );
}

export function Policies() {
  return (
    <Page>
      <PageHeader eyebrow="Customer care" title="Policies" description="Draft wording from the product plan. To be confirmed by an advocate and a chartered accountant before launch." />
      <div className="space-y-5">
        <PolicyTable />
        <Section title="Exchange, care and refunds">
          <DataList items={[{ label: 'Exchange window', value: '7 days, unworn, with original invoice and tag' }, { label: 'Care', value: 'Free cleaning yearly; lifetime setting inspection' }, { label: 'Refunds', value: 'To the original payment method' }, { label: 'Custom order cancellation', value: 'To be confirmed' }, { label: 'Grievances', value: 'Acknowledged in 48 hours, resolved in one month' }]} />
        </Section>
        <Section title="Privacy">
          <p className="text-sm text-muted-foreground">The privacy notice, consent and breach-reporting terms are still to be written. This demo stores sample data only in your own browser.</p>
        </Section>
        <Section title="Trust and quality"><TrustStrip /></Section>
      </div>
    </Page>
  );
}

export function Contact() {
  return (
    <Page width="narrow">
      <PageHeader eyebrow="Customer care" title="Contact" />
      <Section title="Business details">
        <DataList items={['Legal entity name', 'Address', 'Phone', 'Email', 'GSTIN', 'Grievance officer'].map((label) => ({ label, value: 'To be added' }))} />
      </Section>
    </Page>
  );
}

export function Profile() {
  const s = useStore();
  const { user, logout } = useAuth();
  const me = s.customers.find((c) => c.id === user.id);
  const { values, bind } = useForm({ name: me.name, email: me.email, address: me.address });
  const save = (e) => {
    e.preventDefault();
    if (!values.name.trim()) return toast.error('Name is required.');
    dispatch((st) => ({ ...st, customers: st.customers.map((c) => (c.id === me.id ? { ...c, ...values } : c)) }));
    return toast.success('Profile saved');
  };
  return (
    <Page width="narrow">
      <PageHeader eyebrow="Account" title="Profile" />
      <div className="space-y-5">
        <Section title="Your details">
          <form onSubmit={save} className="space-y-4">
            <Field label="Name" htmlFor="name"><Input {...bind('name')} /></Field>
            <Field label="Email" htmlFor="email"><Input type="email" {...bind('email')} /></Field>
            <Field label="Delivery address" htmlFor="address"><Input {...bind('address')} /></Field>
            <Button type="submit">Save</Button>
          </form>
        </Section>
        <Section title="Demo controls" description="Put all sample data back to how it started.">
          <Button variant="outline" onClick={() => { resetDemo(); logout(); }}>Reset demo data</Button>
        </Section>
      </div>
    </Page>
  );
}
