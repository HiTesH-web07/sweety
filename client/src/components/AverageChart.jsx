import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getSlotLabel } from '../../../shared/readings.js';
import { formatDate, formatDay, listDays } from '../dates.js';

// The limits of the "In range" status.
const RANGE_LIMITS = [70, 140];

/** One row per day of the report. A day without readings has no average. */
function getDailyAverages({ from, to, readings }) {
  const byDay = Map.groupBy(readings, (reading) => reading.date);
  return listDays({ from, to }).map((date) => {
    const dayReadings = byDay.get(date);
    if (!dayReadings) return { date };
    const total = dayReadings.reduce((sum, reading) => sum + reading.value, 0);
    return { date, average: total / dayReadings.length, readings: dayReadings };
  });
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { date, average, readings } = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <p>{formatDate(date)}</p>
      <p>
        <strong>{average.toFixed(1)}</strong> average
      </p>
      <ul>
        {readings.map(({ id, slot, value }) => (
          <li key={id}>
            {getSlotLabel(slot)} <strong>{value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The average of each day. The dashed lines are the limits of the "In range" status. */
export default function AverageChart({ report }) {
  const tick = { fill: 'var(--ink-soft)', fontSize: 13 };

  return (
    <figure className="chart">
      <figcaption>Daily average (mg/dl)</figcaption>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart
          data={getDailyAverages(report)}
          margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--teal)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--teal)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            minTickGap={28}
            tickLine={false}
            axisLine={false}
            tick={tick}
          />
          <YAxis
            domain={[
              (lowest) => Math.min(50, Math.floor(lowest / 10) * 10),
              (highest) => Math.max(180, Math.ceil(highest / 10) * 10),
            ]}
            ticks={RANGE_LIMITS}
            width={36}
            tickLine={false}
            axisLine={false}
            tick={tick}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--ink-soft)' }} />
          {RANGE_LIMITS.map((limit) => (
            <ReferenceLine
              key={limit}
              y={limit}
              stroke="var(--control-line)"
              strokeDasharray="4 4"
            />
          ))}
          <Area
            dataKey="average"
            type="monotone"
            stroke="var(--teal)"
            strokeWidth={2}
            fill="url(#chart-fill)"
            activeDot={{ r: 5, fill: 'var(--teal)', stroke: 'var(--surface)', strokeWidth: 2 }}
            connectNulls
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  );
}
