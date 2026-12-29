import type { ComponentProps } from 'react';
import type { BlocksRenderer } from '@strapi/blocks-react-renderer';

export type MarketNumber = number | string | null | undefined;
export interface MarketAsset {
  name: string;
  symbol: string;
  slug: string;
  Logo?: { url: string; alternativeText?: string | null }[] | null;
  Description?: ComponentProps<typeof BlocksRenderer>['content'] | null;
  current_price?: MarketNumber;
  price_change_24h?: MarketNumber;
  market_cap?: MarketNumber;
  volume_24h?: MarketNumber;
  high_24h?: MarketNumber;
  low_24h?: MarketNumber;
  circulating_supply?: MarketNumber;
  max_supply?: MarketNumber;
  rank?: number | null;
  website?: string | null;
  explorer?: string | null;
  chart_data?: string | null;
}

export function marketNumber(value: MarketNumber): number | null {
  if (value == null || (typeof value === 'string' && !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function formatMarketNumber(value: MarketNumber, options: Intl.NumberFormatOptions = {}): string {
  const number = marketNumber(value);
  if (number === null) return '—';
  return new Intl.NumberFormat('en-US', options).format(number);
}

export function formatMarketPrice(value: MarketNumber): string {
  const number = marketNumber(value);
  if (number === null) return '—';
  return formatMarketNumber(number, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: Math.abs(number) < 1 ? 8 : 2,
  });
}

export interface ChartPoint {
  timestamp: number;
  price: number;
}

// Accept CoinGecko's prices array or an array of [timestamp, price] / objects.
export function parseMarketChart(raw: string | null | undefined): ChartPoint[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    const rows = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && 'prices' in parsed
        ? parsed.prices
        : null;
    if (!Array.isArray(rows)) return [];
    return rows.flatMap((row: unknown): ChartPoint[] => {
      if (!row || typeof row !== 'object') return [];
      const record = row as Record<string, unknown>;
      const time = Array.isArray(row) ? row[0] : record.timestamp ?? record.date;
      const price = Array.isArray(row) ? row[1] : record.price;
      if ((typeof time !== 'number' && typeof time !== 'string') ||
          (typeof price !== 'number' && typeof price !== 'string')) return [];
      let timestamp = typeof time === 'number' || /^\d+$/.test(time) ? Number(time) : Date.parse(time);
      if (timestamp > 0 && timestamp < 100000000000) timestamp *= 1000;
      const number = marketNumber(price);
      if (!Number.isFinite(timestamp) || timestamp <= 0 ||
          timestamp > 8640000000000000 || number === null || number < 0) return [];
      return [{ timestamp, price: number }];
    }).sort((a, b) => a.timestamp - b.timestamp);
  } catch {
    return [];
  }
}
