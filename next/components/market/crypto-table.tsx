import Image from 'next/image';
import Link from 'next/link';
import { IconArrowUp, IconArrowDown } from '@tabler/icons-react';
import {
  formatMarketNumber,
  formatMarketPrice,
  marketNumber,
  parseMarketChart,
  type ChartPoint,
  type MarketAsset,
} from '@/lib/market';
import { normalizeStrapiMediaUrl } from '@/lib/utils';

function compactUsd(value: MarketAsset['market_cap']) {
  return formatMarketNumber(value, {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  });
}

function Sparkline({ points }: { points: ChartPoint[] }) {
  if (points.length < 2) return <span className="text-slate-400">—</span>;
  const latest = points[points.length - 1].timestamp;
  const recent = points.filter((point) => point.timestamp >= latest - 7 * 86400000);
  if (recent.length < 2) return <span className="text-slate-400">—</span>;
  const positive = recent[recent.length - 1].price >= recent[0].price;
  const min = Math.min(...recent.map((point) => point.price));
  const max = Math.max(...recent.map((point) => point.price));
  const span = max - min || 1;
  const start = recent[0].timestamp;
  const duration = latest - start || 1;
  const line = recent.map((point) => {
    const x = 2 + ((point.timestamp - start) / duration) * 116;
    const y = 28 - ((point.price - min) / span) * 24;
    return x.toFixed(2) + ',' + y.toFixed(2);
  }).join(' ');
  return (
    <svg viewBox="0 0 120 32" width="120" height="32" role="img" aria-label="Recent price trend">
      <polyline points={line} fill="none" stroke={positive ? '#16a34a' : '#dc2626'}
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CryptoTable({ assets, locale }: { assets: MarketAsset[]; locale: string }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white text-slate-900">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs text-slate-500 sm:text-sm">
            <th scope="col" className="w-8 p-2 text-center font-medium sm:w-12 sm:p-4">#</th>
            <th scope="col" className="min-w-[120px] p-2 font-medium sm:p-4">Name</th>
            <th scope="col" className="min-w-[80px] p-2 text-right font-medium sm:p-4">Price</th>
            <th scope="col" className="min-w-[70px] p-2 text-right font-medium sm:p-4">24h</th>
            <th scope="col" className="hidden p-4 text-right font-medium md:table-cell">Market Cap</th>
            <th scope="col" className="hidden p-4 text-right font-medium lg:table-cell">Volume (24h)</th>
            <th scope="col" className="hidden w-32 p-4 font-medium xl:table-cell">Last 7 Days</th>
          </tr>
        </thead>
        <tbody>
          {assets.filter((asset) => asset.slug).map((asset) => {
            const change = marketNumber(asset.price_change_24h);
            const positive = change !== null && change >= 0;
            const logo = asset.Logo?.find((item) => item?.url);
            const points = parseMarketChart(asset.chart_data);
            const Arrow = positive ? IconArrowUp : IconArrowDown;
            return (
              <tr key={asset.slug} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                <td className="p-2 text-center text-xs font-medium text-slate-500 sm:p-4 sm:text-sm">{asset.rank ?? '—'}</td>
                <td className="p-2 sm:p-4">
                  <Link href={'/' + locale + '/market/' + encodeURIComponent(asset.slug)}
                    className="flex items-center gap-2 hover:underline sm:gap-3">
                    {logo && (
                      <Image src={normalizeStrapiMediaUrl(logo.url)} alt={logo.alternativeText || asset.name}
                        width={32} height={32} unoptimized className="h-6 w-6 rounded-full object-contain sm:h-8 sm:w-8" />
                    )}
                    <span className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                      <span className="text-sm font-medium sm:text-base">{asset.name}</span>
                      <span className="text-xs uppercase text-slate-500">{asset.symbol}</span>
                    </span>
                  </Link>
                </td>
                <td className="p-2 text-right text-xs font-medium sm:p-4 sm:text-sm">{formatMarketPrice(asset.current_price)}</td>
                <td className="p-2 text-right sm:p-4">
                  {change === null ? <span className="text-slate-400">—</span> : (
                    <span className={'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium sm:gap-1 sm:px-2 ' +
                      (positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                      <Arrow className="h-3 w-3" />{Math.abs(change).toFixed(1)}%
                    </span>
                  )}
                </td>
                <td className="hidden p-4 text-right md:table-cell">{compactUsd(asset.market_cap)}</td>
                <td className="hidden p-4 text-right lg:table-cell">{compactUsd(asset.volume_24h)}</td>
                <td className="hidden p-4 xl:table-cell"><Sparkline points={points} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
