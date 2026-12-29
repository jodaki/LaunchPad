import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import ClientSlugHandler from '../ClientSlugHandler';
import PageContent from '@/lib/shared/PageContent';
import { generateMetadataObject } from '@/lib/shared/metadata';
import { fetchCollectionType } from '@/lib/strapi';
import type { LocaleSlugParamsProps } from '@/types/types';

async function getPage(slug: string, locale: string) {
  const [pageData] = await fetchCollectionType('pages', {
    filters: { slug: { $eq: slug } },
    locale,
  });
  return pageData;
}

export async function generateMetadata({
  params,
}: LocaleSlugParamsProps): Promise<Metadata> {
  const { slug, locale } = await params;
  if (slug.toLowerCase() === 'market') return { title: 'Market' };
  const pageData = await getPage(slug, locale);
  if (!pageData) return { title: 'Page Not Found' };
  return generateMetadataObject(pageData.seo);
}

export default async function Page({ params }: LocaleSlugParamsProps) {
  const { slug, locale } = await params;
  if (slug.toLowerCase() === 'market') permanentRedirect('/' + locale + '/market');

  const pageData = await getPage(slug, locale);
  if (!pageData) notFound();

  const localizedSlugs = (pageData.localizations ?? []).reduce(
    (acc: Record<string, string>, localization: { locale: string; slug: string }) => {
      acc[localization.locale] = localization.slug;
      return acc;
    },
    { [locale]: slug }
  );

  return (
    <>
      <ClientSlugHandler localizedSlugs={localizedSlugs} />
      <PageContent pageData={pageData} />
    </>
  );
}
