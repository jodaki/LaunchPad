import { Suspense } from 'react';
import { MarketCards } from '@/components/market/market-cards';
import { CryptoTable } from '@/components/market/crypto-table';
import type { Metadata } from 'next';
import { fetchCollectionType } from '@/lib/strapi';
import type { MarketAsset } from '@/lib/market';

export const metadata: Metadata = { title: 'Market', description: 'Browse market assets.' };

interface PageProps {
  params: Promise<{ locale: string }>;
}

async function MarketList({ params }: PageProps) {
  const { locale } = await params;
  const assets = await fetchCollectionType<MarketAsset[]>('market-assets', {
    pagination: { page: 1, pageSize: 100 },
    sort: ['rank:asc', 'name:asc'],
    populate: ['Logo'],
  });

  return (
    <main className="pt-[8rem] pb-[25rem]  container mx-auto max-w-6xl px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">Market</h1>
      {assets.length === 0 ? (
        <p className="text-muted-foreground">No published market assets yet.</p>
      ) : (
        <>
          <MarketCards assets={assets} locale={locale} />
          <CryptoTable assets={assets} locale={locale} />
        </>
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
