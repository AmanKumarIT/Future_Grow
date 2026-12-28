import { Page, PageHeader, StatCard, Section, DataList } from '@/components/system';
import { RateTrendChart } from '@/components/charts';
import { useStore } from '@/store';
import { rupees } from '@/lib/format';
import { formatDateTime } from '@/lib/dates';

export default function GoldRate() {
  const s = useStore();
  return (
    <Page>
      <PageHeader eyebrow="Jewellery" title="Gold rate" description={`Sample rates per gram. Last updated ${formatDateTime(s.rateUpdatedAt)}.`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Object.entries(s.rates).map(([k, v]) => <StatCard key={k} label={`${k} gold`} value={rupees(v)} hint="per gram" />)}</div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <RateTrendChart />
        <Section title="How your price is calculated">
          <DataList items={[{ label: 'Gold value', value: 'Net weight × day’s rate' }, { label: 'Diamond / stone', value: 'Certificate, carat and grade' }, { label: 'Making and polishing', value: 'Fixed or %, shown before sale' }, { label: 'GST', value: 'As applicable' }]} />
        </Section>
      </div>
    </Page>
  );
}
