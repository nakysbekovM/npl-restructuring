import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatTenge } from '../utils/format';

interface CashFlowChartProps {
  cashFlowsA: number[];
  cashFlowsB: number[];
}

interface ChartRow {
  month: number;
  cfA: number | null;
  cfB: number | null;
}

export function CashFlowChart({ cashFlowsA, cashFlowsB }: CashFlowChartProps) {
  const monthCount = Math.max(cashFlowsA.length, cashFlowsB.length);
  const data: ChartRow[] = Array.from({ length: monthCount }, (_, i) => ({
    month: i + 1,
    cfA: i < cashFlowsA.length ? cashFlowsA[i] : null,
    cfB: i < cashFlowsB.length ? cashFlowsB[i] : null,
  }));

  return (
    <div className="cashflow-chart">
      <h3>Денежные потоки по месяцам</h3>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 8, right: 24, bottom: 8, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} label={{ value: 'Месяц', position: 'insideBottom', offset: -4 }} />
          <YAxis tickFormatter={(v) => new Intl.NumberFormat('ru-RU', { notation: 'compact' }).format(v)} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => formatTenge(Number(value))} labelFormatter={(m) => `Месяц ${m}`} />
          <Legend />
          <Line type="monotone" dataKey="cfA" name="Сценарий А (взыскание)" stroke="var(--chart-line-a)" strokeWidth={2} dot={false} connectNulls={false} />
          <Line type="monotone" dataKey="cfB" name="Сценарий Б (реструктуризация)" stroke="var(--chart-line-b)" strokeWidth={2} dot={false} connectNulls={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
