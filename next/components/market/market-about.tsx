import { BlocksRenderer } from '@strapi/blocks-react-renderer';
import { IconExternalLink } from '@tabler/icons-react';
import type { MarketAsset } from '@/lib/market';

export function MarketAbout({ name, description, website, explorer }: {
  name: string;
  description: MarketAsset['Description'];
  website?: string | null;
  explorer?: string | null;
}) {
  const links = [
    { label: 'Website', href: website },
    { label: 'Explorer', href: explorer },
  ].filter((link): link is { label: string; href: string } =>
    typeof link.href === 'string' && /^https?:\/\//i.test(link.href.trim())
  );
  if (!description?.length && !links.length) return null;
  return (
    <section className=" bg-[#fafafa] rounded-xl border bg-card shadow-sm p-4 sm:p-6 space-y-5">
      <h2 className="text-black text-lg sm:text-xl font-semibold">About {name}</h2>
      {!!description?.length && (
        <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
          <BlocksRenderer content={description} />
        </div>
      )}
      {!!links.length && (
        <div className="flex flex-wrap gap-2">
          {links.map(({ label, href }) => (
            <a key={label} href={href.trim()} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border bg-background hover:bg-muted">
              {label}<IconExternalLink className="h-4 w-4" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
