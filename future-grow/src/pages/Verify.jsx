import { useState } from 'react';
import { Search, BadgeCheck } from 'lucide-react';
import { Page, PageHeader, Section, Field, DataList, Notice } from '@/components/system';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useStore } from '@/store';

export default function Verify() {
  const s = useStore();
  const [huid, setHuid] = useState('');
  const [result, setResult] = useState(undefined);
  const check = (e) => {
    e.preventDefault();
    const piece = s.stock.find((x) => x.huid === huid.trim().toUpperCase());
    setResult(piece ? { piece, p: s.products.find((x) => x.sku === piece.sku) } : null);
  };
  return (
    <Page width="narrow">
      <PageHeader eyebrow="Trust" title="Verify your jewellery" description="Look up a piece by the 6-character HUID on your invoice." />
      <Section>
        <form onSubmit={check} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="HUID" htmlFor="huid" hint="Sample to try: S01X01" className="flex-1"><Input id="huid" maxLength={6} value={huid} onChange={(e) => setHuid(e.target.value)} className="font-mono uppercase" /></Field>
          <Button type="submit" className="sm:mb-7"><Search />Look up</Button>
        </form>
      </Section>
      <div className="mt-5 space-y-5">
        {result === null && <Notice tone="warning" title="Not found in FUTURE GROW records">Check the code, or contact the store.</Notice>}
        {result && (
          <Section title={<span className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" />{result.p.name}</span>}>
            <DataList items={[{ label: 'HUID', value: result.piece.huid }, { label: 'Code', value: result.p.sku }, { label: 'Purity', value: result.p.purity }, { label: 'Net weight', value: `${result.p.netWt} g` }, { label: 'Stone', value: result.p.stoneType }]} />
          </Section>
        )}
        <Notice title="Confirm the official hallmark">This page shows only our own (sample) records. Check the HUID on the government’s BIS CARE app.</Notice>
      </div>
    </Page>
  );
}
