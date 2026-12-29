import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchCollectionType } from '@/lib/strapi';
import { formatMarketPrice, type MarketAsset } from '@/lib/market';

export const metadata: Metadata = { title: 'Market', description: 'Browse market assets.' };

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function MarketList({ params }: PageProps) {
  const { locale } = await params;
  const assets = await fetchCollectionType<MarketAsset[]>('market-assets', {
    pagination: { page: 1, pageSize: 100 },
    sort: ['rank:asc', 'name:asc'],
  });

  return (
    <main className="pt-[8rem] pb-[25rem]  container mx-auto max-w-6xl px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">Market</h1>
      {assets.length === 0 ? (
        <p className="text-muted-foreground">No published market assets yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.filter((asset) => asset.slug).map((asset) => (
            <Link key={asset.slug} href={'/' + locale + '/market/' + encodeURIComponent(asset.slug)}
              className="rounded-xl border bg-card p-4 shadow-sm hover:bg-muted transition-colors">
              <h2 className="font-semibold">{asset.name} <span className="text-sm text-muted-foreground">{asset.symbol}</span></h2>
              <p className="mt-2">{formatMarketPrice(asset.current_price)}</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

export default function MarketPage({ params }: PageProps) {
  return (
    <Suspense fallback={<main className="container mx-auto p-8">Loading market…</main>}>
      <MarketList params={params} />
    </Suspense>
  );
}
