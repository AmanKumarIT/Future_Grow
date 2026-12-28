import { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import ChartShell from './ChartShell';
import { ChartEmpty } from './ChartStates';
import ChartTooltipPanel, { ChartLegend } from './ChartTooltip';
import { CHART, axisProps, gridProps, lineCursor, barCursor } from './chartTheme';
import { SegmentedControl } from '@/components/system';
import { useStore } from '@/store';
import { COLLECTIONS } from '@/data/catalogue';
import { rupees, compactRupees } from '@/lib/format';

const tip = (label, money = true) => function Tip({ active, payload, label: x }) {
  if (!active || !payload?.length) return null;
  return <ChartTooltipPanel title={x} rows={[{ label, value: money ? rupees(payload[0].value) : payload[0].value, color: CHART.primary }]} />;
};

const day = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const month = (iso) => new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });

/** Sum `value(item)` by `key(item)`, keeping first-seen order. */
const group = (items, key, value) => Object.entries(items.reduce((m, i) => ({ ...m, [key(i)]: (m[key(i)] || 0) + value(i) }), {})).map(([name, v]) => ({ name, value: v }));

function Bars({ title, data, label, color = CHART.primary, empty }) {
  return (
    <ChartShell title={title}>
      {!data.length ? <ChartEmpty message={empty} /> : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
            <CartesianGrid {...gridProps} />
            <XAxis {...axisProps} dataKey="name" />
            <YAxis {...axisProps} width={52} tickFormatter={compactRupees} />
            <Tooltip content={tip(label)} cursor={barCursor} />
            <Bar dataKey="value" fill={color} radius={[6, 6, 0, 0]} maxBarSize={44} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartShell>
  );
}

export function RateTrendChart() {
  const { rateHistory } = useStore();
  const [purity, setPurity] = useState('22K');
  const data = rateHistory.slice(-10).map((r) => ({ name: day(r.at), value: r.rates[purity] }));
  return (
    <ChartShell title="Gold rate trend" description="Per gram, sample data"
      right={<SegmentedControl size="sm" ariaLabel="Purity" value={purity} onChange={setPurity} options={['24K', '22K', '18K'].map((v) => ({ value: v, label: v }))} />}>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...axisProps} dataKey="name" minTickGap={16} />
          <YAxis {...axisProps} width={52} domain={['dataMin - 100', 'dataMax + 100']} tickFormatter={compactRupees} />
          <Tooltip content={tip(`${purity} rate`)} cursor={lineCursor} />
          <Area type="monotone" dataKey="value" stroke={CHART.primary} strokeWidth={2} fill={CHART.blue} fillOpacity={0.18} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function CollectionChart({ orders, title = 'Purchases by collection' }) {
  const data = group(orders.flatMap((o) => o.lines), (l) => COLLECTIONS.find((c) => c.id === l.collection)?.name.split(' ')[0] || l.collection, (l) => l.breakup.total);
  return <Bars title={title} data={data} label="Value" empty="No purchases yet" />;
}

export function OrderValueChart({ orders, title = 'Order value by month' }) {
  const data = group([...orders].reverse(), (o) => month(o.createdAt), (o) => o.total);
  return <Bars title={title} data={data} label="Order value" color={CHART.blue} empty="No orders yet" />;
}

export function DiscountChart({ rewards }) {
  const data = group([...rewards].reverse(), (r) => month(r.issuedAt), (r) => r.amount);
  return <Bars title="Referral discounts received" data={data} label="Discount" color={CHART.sun} empty="No referral discounts yet" />;
}

export function BreakupPieChart({ orders }) {
  const lines = orders.flatMap((o) => o.lines);
  const parts = [['Gold', 'goldValue', CHART.blue], ['Stones', 'stoneValue', CHART.primary], ['Making', 'making', CHART.violet], ['GST', 'gst', CHART.sun]]
    .map(([name, key, fill]) => ({ name, fill, value: lines.reduce((n, l) => n + l.breakup[key], 0) }));
  const total = parts.reduce((n, p) => n + p.value, 0);
  return (
    <ChartShell title="Where your money went">
      {!total ? <ChartEmpty message="No purchases yet" /> : (
        <>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={parts.filter((p) => p.value)} dataKey="value" innerRadius={50} outerRadius={76} paddingAngle={3} stroke="none">
                {parts.filter((p) => p.value).map((p) => <Cell key={p.name} fill={p.fill} />)}
              </Pie>
              <Tooltip formatter={(v) => rupees(v)} />
            </PieChart>
          </ResponsiveContainer>
          <ChartLegend items={parts.map((p) => ({ label: p.name, value: rupees(p.value), color: p.fill }))} />
        </>
      )}
    </ChartShell>
  );
}
