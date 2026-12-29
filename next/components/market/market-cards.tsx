import Link from 'next/link';
import { formatMarketPrice, marketNumber, type MarketAsset } from '@/lib/market';

export function MarketCard({ asset, locale }: { asset: MarketAsset; locale: string }) {
  const change = marketNumber(asset.price_change_24h);
  return (
    <Link href={'/' + locale + '/market/' + encodeURIComponent(asset.slug)}
      className="rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">
      <h2 className="font-semibold">
        {asset.name} <span className="text-sm text-slate-500">{asset.symbol}</span>
      </h2>
      <p className="mt-3 text-xl font-bold">{formatMarketPrice(asset.current_price)}</p>
      {change !== null && (
        <p className={'mt-1 text-sm font-medium ' + (change >= 0 ? 'text-green-700' : 'text-red-600')}>
          {change > 0 ? '+' : ''}{change.toFixed(2)}%
          <span className="ml-1 font-normal text-slate-500">from yesterday</span>
        </p>
      )}
    </Link>
  );
}

export function MarketCards({ assets, locale }: { assets: MarketAsset[]; locale: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {assets.filter((asset) => asset.slug).map((asset) => (
        <MarketCard key={asset.slug} asset={asset} locale={locale} />
      ))}
    </div>
  );
}
