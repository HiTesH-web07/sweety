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
import { SLOTS } from '../../../shared/readings.js';
import { formatDate, formatDay, listDays } from '../dates.js';

/** One row per day, for example { date: '2026-10-15', morning: 100, after_lunch: 142 }. */
function groupByDay(report) {
  const rows = new Map(listDays(report).map((date) => [date, { date }]));
  report.readings.forEach(({ date, slot, value }) => {
    rows.get(date)[slot] = value;
  });
  return [...rows.values()];
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p>{formatDate(label)}</p>
      <ul>
        {payload.map(({ dataKey, name, value }) => (
          <li key={dataKey}>
            <i className={`line-key slot-${dataKey}`} />
            <strong>{value}</strong> {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChartLegend() {
  return (
    <ul className="chart-legend">
      {SLOTS.map(({ id, label }) => (
        <li key={id}>
          <i className={`line-key slot-${id}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}

/** A line per time slot over the days of the report. A missed reading does not break the line. */
export default function ReadingsChart({ report }) {
  return (
    <figure className="chart">
      <figcaption>Readings by time of day (mg/dl)</figcaption>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={groupByDay(report)} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            minTickGap={28}
            tickLine={false}
            axisLine={{ stroke: 'var(--line)' }}
            tick={{ fill: 'var(--ink-soft)', fontSize: 14 }}
          />
          <YAxis
            domain={[(min) => Math.max(0, Math.floor(min / 20) * 20 - 20), 'auto']}
            width={40}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--ink-soft)', fontSize: 14 }}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--ink-soft)' }} />
          <Legend verticalAlign="top" content={<ChartLegend />} />
          {SLOTS.map(({ id, label }) => (
            <Line
              key={id}
              dataKey={id}
              name={label}
              stroke={`var(--slot-${id})`}
              strokeWidth={2}
              dot={{ r: 2.5, strokeWidth: 0, fill: `var(--slot-${id})` }}
              activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
