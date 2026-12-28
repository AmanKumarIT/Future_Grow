import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PenTool, Upload } from 'lucide-react';
import { Page, PageHeader, Section, Field, NativeSelect, DataList, StatusBadge, EmptyState, Notice } from '@/components/system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@/components/shop/parts';
import { useStore, dispatch } from '@/store';
import { useAuth } from '@/store/auth';
import { createEstimate, patchEstimate } from '@/store/actions';
import { rupees } from '@/lib/format';

export default function CustomOrder() {
  const s = useStore();
  const { user } = useAuth();
  const me = user?.role === 'customer' ? user.id : null;
  const { values, bind, reset } = useForm({ title: '', purity: '22K', reference: '', note: '' });
  const [file, setFile] = useState('');
  const mine = s.estimates.filter((e) => e.customerId === me);
  const submit = (e) => {
    e.preventDefault();
    if (!values.title.trim()) return toast.error('Describe the piece you want.');
    if (!file && !values.reference) return toast.error('Upload a design or pick a catalogue piece.');
    dispatch(createEstimate, { customerId: me, title: values.title.trim(), purity: values.purity, fileName: file || values.reference, note: values.note });
    reset(); setFile(''); e.target.reset();
    return toast.success('Enquiry sent (demo). We will send a written estimate.');
  };
  return (
    <Page>
      <PageHeader eyebrow="Bridal & custom" title="Custom order" description="Send a design, receive a written estimate, and confirm it before work starts." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="New enquiry">
          {!me ? <Notice title="Sign in to send an enquiry" action={<Button asChild size="sm"><Link to="/login" state={{ from: '/custom-order' }}>Sign in</Link></Button>} /> : (
            <form onSubmit={submit} className="space-y-4">
              <Field label="What would you like made?" htmlFor="title" required><Input {...bind('title')} /></Field>
              <Field label="Upload your design" htmlFor="design" hint="Only the file name is kept in this demo."><Input id="design" type="file" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files[0]?.name || '')} /></Field>
              <Field label="Or pick from the catalogue" htmlFor="reference"><NativeSelect {...bind('reference')}><option value="">None</option>{s.products.filter((p) => p.published).map((p) => <option key={p.sku} value={p.sku}>{p.name}</option>)}</NativeSelect></Field>
              <Field label="Purity" htmlFor="purity"><NativeSelect {...bind('purity')}><option>22K</option><option>18K</option><option>14K</option></NativeSelect></Field>
              <Field label="Notes" htmlFor="note" optional><Textarea {...bind('note')} /></Field>
              <Button type="submit" className="w-full"><Upload />Request estimate</Button>
            </form>
          )}
        </Section>
        <div className="space-y-5">
          {!mine.length && <Section title="Your estimates"><EmptyState compact icon={PenTool} title="No enquiries yet" /></Section>}
          {mine.map((x) => (
            <Section key={x.id} title={x.title} description={`${x.id} · ${x.fileName}`} actions={<StatusBadge status={x.status === 'submitted' ? 'submitted' : x.status === 'estimated' ? 'review' : 'approved'} label={x.status} />}>
              {x.total ? (
                <>
                  <DataList items={[{ label: 'Purity', value: x.purity }, { label: 'Estimated weight', value: `${x.weight} g` }, { label: 'Stones', value: x.stones }, { label: 'Making charges', value: rupees(x.making), num: true }, { label: 'Estimated total', value: rupees(x.total), num: true }, { label: 'Stated advance', value: rupees(x.advance), num: true }]} />
                  <p className="mt-3 text-xs text-muted-foreground">{x.note} Cancellation terms for custom orders: to be confirmed by FUTURE GROW.</p>
                  {x.status === 'estimated' && <Button className="mt-3 w-full" onClick={() => { dispatch(patchEstimate, x.id, { status: 'approved' }, 'Customer'); toast.success('Estimate approved. The advance is paid in store in this demo.'); }}>Approve estimate</Button>}
                </>
              ) : <p className="text-sm text-muted-foreground">Our team is preparing your written estimate.</p>}
            </Section>
          ))}
        </div>
      </div>
    </Page>
  );
}
