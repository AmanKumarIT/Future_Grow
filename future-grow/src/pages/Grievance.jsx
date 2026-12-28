import toast from 'react-hot-toast';
import { MessageSquareWarning } from 'lucide-react';
import { Page, PageHeader, Section, Field, DataList, StatusBadge, EmptyState } from '@/components/system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@/components/shop/parts';
import { useStore, dispatch } from '@/store';
import { useAuth } from '@/store/auth';
import { fileGrievance, grievanceDeadlines } from '@/store/actions';
import { formatDate, formatDateTime } from '@/lib/dates';

export default function Grievance() {
  const s = useStore();
  const { user } = useAuth();
  const mine = s.grievances.filter((g) => g.customerId === user.id);
  const { values, bind, reset } = useForm({ subject: '', detail: '' });
  const submit = (e) => {
    e.preventDefault();
    if (!values.subject.trim() || !values.detail.trim()) return toast.error('Fill in both fields.');
    const next = dispatch(fileGrievance, { customerId: user.id, ...values });
    reset();
    return toast.success(`Reference ${next.grievances[0].id}. A copy is shown below (email is simulated).`);
  };
  return (
    <Page>
      <PageHeader eyebrow="Customer care" title="Grievance" description="We acknowledge within 48 hours and resolve within one month. Grievance officer: to be added." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Raise a complaint">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Subject" htmlFor="subject" required><Input {...bind('subject')} /></Field>
            <Field label="What happened?" htmlFor="detail" required><Textarea {...bind('detail')} /></Field>
            <Button type="submit" className="w-full">Submit complaint</Button>
          </form>
        </Section>
        <div className="space-y-5">
          {!mine.length && <Section><EmptyState compact icon={MessageSquareWarning} title="No complaints" /></Section>}
          {mine.map((g) => {
            const d = grievanceDeadlines(g);
            return (
              <Section key={g.id} title={g.subject} description={g.id} actions={<StatusBadge status={g.status} />}>
                <p className="text-sm text-muted-foreground">{g.detail}</p>
                <DataList className="mt-2" items={[{ label: 'Acknowledge by', value: formatDateTime(d.acknowledgeBy) }, { label: 'Resolve by', value: formatDate(d.resolveBy) }]} />
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">{g.history.map((h, i) => <li key={i}>{formatDateTime(h.at)} — {h.text}</li>)}</ul>
              </Section>
            );
          })}
        </div>
      </div>
    </Page>
  );
}
