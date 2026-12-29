'use client';

import { useId, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatMarketPrice, type ChartPoint } from '@/lib/market';

const ranges = [
  { days: 1, label: '24H' },
  { days: 7, label: '7D' },
  { days: 30, label: '30D' },
  { days: 90, label: '90D' },
  { days: 365, label: '1Y' },
];

function formatDate(timestamp: number, days: number) {
  return new Intl.DateTimeFormat('en-US', days === 1
    ? { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }
    : { month: 'short', day: 'numeric', timeZone: 'UTC' }
  ).format(timestamp);
}

function CustomTooltip({ active, payload, label, days }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-white px-3 py-2 shadow-sm">
        <p className="text-xs text-gray-500 mb-0.5">
          {formatDate(Number(label), days)}
        </p>
        <p className="text-sm font-bold text-black">
          {formatMarketPrice(Number(payload[0].value))}
        </p>
      </div>
    );
  }
  return null;
}

export function MarketChart({ name, data }: { name: string; data: ChartPoint[] }) {
  const [days, setDays] = useState(7);
  const gradient = 'price-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const latest = data[data.length - 1]?.timestamp;
  const points = latest == null
    ? []
    : data.filter((point) => point.timestamp >= latest - days * 86400000);
  const positive = points.length > 1 && points[points.length - 1].price >= points[0].price;
  const color = positive ? '#22c55e' : '#ef4444';

  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b border-gray-100">
        <h2 className="text-lg sm:text-xl font-semibold text-black">
          {name} Price Chart
        </h2>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-full w-fit">
          {ranges.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              aria-pressed={days === range.days}
              className={
                'px-3 py-1.5 text-xs sm:text-sm rounded-full transition-colors ' +
                (days === range.days
                  ? 'bg-white text-black shadow-sm font-medium'
                  : 'text-gray-500 hover:text-black')
              }
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="px-2 sm:px-4 py-4 sm:py-5">
        {points.length < 2 ? (
          <p className="h-[280px] flex items-center justify-center text-sm text-gray-500 text-center">
            No price history available for this range.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={points} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="timestamp"
                type="number"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(value) => formatDate(value, days)}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                tickFormatter={formatMarketPrice}
                width={80}
              />
              <Tooltip content={<CustomTooltip days={days} />} />
              <Area
                type="monotone"
                dataKey="price"
                stroke={color}
                strokeWidth={2}
                fill={`url(#${gradient})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}