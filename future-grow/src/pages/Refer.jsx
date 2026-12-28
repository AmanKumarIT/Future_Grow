import { useState } from 'react';
import toast from 'react-hot-toast';
import { Gift, UserRound, Copy } from 'lucide-react';
import { Page, PageHeader, Section, StatCard, SegmentedControl, RecordRow, IconTile, StatusBadge, EmptyState, Meter, Amount } from '@/components/system';
import { Button } from '@/components/ui/button';
import { useStore, dispatch } from '@/store';
import { useAuth } from '@/store/auth';
import { issueReward, referralStatus, usableRewards, REWARDS_PER_YEAR, DAY } from '@/store/actions';
import { copyText, COPY_FAILED } from '@/lib/clipboard';
import { rupees } from '@/lib/format';
import { formatDate } from '@/lib/dates';

const LABEL = { joined: ['inactive', 'No purchase yet'], waiting: ['pending', 'In 7-day period'], ready: ['review', 'Ready'], rewarded: ['completed', 'Rewarded'] };
const RULES = ['Only friends you refer directly count. Nothing is earned from anyone your friend refers.', '₹500 off a future purchase, after your friend’s paid order passes the 7-day exchange period.', 'Not cash. It cannot be withdrawn or transferred.', 'Valid for 12 months. At most 5 rewards a year.', 'No fee, minimum purchase or target.'];

export default function Refer() {
  const s = useStore();
  const { user } = useAuth();
  const [tab, setTab] = useState('friends');
  const me = s.customers.find((c) => c.id === user.id);
  const friends = s.customers.filter((c) => c.referredBy === me.id);
  const rewards = s.rewards.filter((r) => r.ownerId === me.id);
  const thisYear = rewards.filter((r) => Date.now() - Date.parse(r.issuedAt) < 365 * DAY).length;
  const claim = (id) => { try { dispatch(issueReward, me.id, id); toast.success('₹500 discount added'); } catch (e) { toast.error(e.message); } };
  const copy = async () => ((await copyText(me.code)) ? toast.success('Code copied') : toast.error(COPY_FAILED));
  return (
    <Page>
      <PageHeader eyebrow="Customer care" title="Refer a friend" description="A simple thank-you discount for direct referrals."
        actions={<Button variant="soft" onClick={copy}><Copy />{me.code}</Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Friends referred" value={friends.length} icon={UserRound} />
        <StatCard label="Discount available" value={rupees(usableRewards(s, me.id).reduce((n, r) => n + r.amount, 0))} icon={Gift} tone="primary" />
        <StatCard label="Rewards this year" value={`${thisYear} of ${REWARDS_PER_YEAR}`} footer={<Meter value={thisYear} max={REWARDS_PER_YEAR} label="Yearly reward limit" />} />
      </div>
      <SegmentedControl className="my-4" ariaLabel="Referral view" value={tab} onChange={setTab} options={[{ value: 'friends', label: 'Friends' }, { value: 'rewards', label: 'Discounts' }, { value: 'rules', label: 'How it works' }]} />
      <Section contentClassName="p-0 sm:p-0">
        {tab === 'friends' && (!friends.length ? <EmptyState icon={UserRound} title="No friends referred yet" /> : (
          <ul className="divide-y divide-border">{friends.map((f) => {
            const st = referralStatus(s, me.id, f);
            return <li key={f.id}><RecordRow leading={<IconTile icon={UserRound} />} title={f.name} subtitle="Referred by you" trailing={<StatusBadge status={LABEL[st][0]} label={LABEL[st][1]} />} meta={st === 'ready' && <Button size="sm" onClick={() => claim(f.id)}>Get ₹500 off</Button>} /></li>;
          })}</ul>
        ))}
        {tab === 'rewards' && (!rewards.length ? <EmptyState icon={Gift} title="No discounts yet" /> : (
          <ul className="divide-y divide-border">{rewards.map((r) => <li key={r.id}><RecordRow leading={<IconTile icon={Gift} tone="primary" />} title={`${r.id} · discount on a future purchase`} subtitle={r.usedOn ? `Used on ${r.usedOn}` : `Valid until ${formatDate(Date.parse(r.issuedAt) + 365 * DAY)}`} trailing={<Amount>{rupees(r.amount)} off</Amount>} /></li>)}</ul>
        ))}
        {tab === 'rules' && <ul className="list-disc space-y-2 p-6 pl-10 text-sm text-muted-foreground">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>}
      </Section>
    </Page>
  );
}
