import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MarketHeader } from '@/components/market/market-header';
import { MarketChart } from '@/components/market/market-chart';
import { MarketAbout } from '@/components/market/market-about';
import { fetchCollectionType } from '@/lib/strapi';
import { formatMarketPrice, parseMarketChart, type MarketAsset } from '@/lib/market';
import { normalizeStrapiMediaUrl } from '@/lib/utils';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function getMarket(slug: string): Promise<MarketAsset | null> {
  const [asset] = await fetchCollectionType<MarketAsset[]>('market-assets', {
    filters: { slug: { $eq: slug } },
    populate: ['Logo'],
  });
  return asset ?? null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const asset = await getMarket(slug);
  if (!asset) return { title: 'Market Not Found' };
  const image = asset.Logo?.[0]?.url;
  return {
    title: asset.name + ' (' + (asset.symbol ?? '').toUpperCase() + ') Price',
    description: 'Track ' + asset.name + ' price and market statistics. Current price: ' +
      formatMarketPrice(asset.current_price),
    openGraph: {
      title: asset.name + ' Price',
      ...(image ? { images: [normalizeStrapiMediaUrl(image)] } : {}),
    },
  };
}

async function MarketContent({ params }: PageProps) {
  const { slug } = await params;
  const asset = await getMarket(slug);
  if (!asset) notFound();
  return (
    <div className=" container mx-auto px-4 sm:px-5 py-6 space-y-6 max-w-6xl pt-[8rem] lg:max-w-7xl">
      
      <MarketHeader asset={asset} />
      <MarketChart name={asset.name} data={parseMarketChart(asset.chart_data)} />
       
      <MarketAbout name={asset.name} description={asset.Description}
        website={asset.website} explorer={asset.explorer} />
    </div>
  );
}

export default function MarketPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="container mx-auto p-8">Loading market…</div>}>
      <MarketContent params={params} />
    </Suspense>
  );
}
