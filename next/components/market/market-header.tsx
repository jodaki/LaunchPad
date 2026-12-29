"use client";

import Image from "next/image";
import { IconArrowUpRight, IconArrowDownRight } from "@tabler/icons-react";
import { normalizeStrapiMediaUrl } from "@/lib/utils";
import {
  formatMarketNumber,
  formatMarketPrice,
  marketNumber,
  type MarketAsset,
} from "@/lib/market";

function PriceChange({
  value,
  label,
}: {
  value: number | null;
  label: string;
}) {
  if (value === null) return null;
  const isPositive = value >= 0;
  const Icon = isPositive ? IconArrowUpRight : IconArrowDownRight;

  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-600 text-xs sm:text-sm">{label}</span>
      <span
        className={`flex items-center gap-1 text-xs sm:text-sm font-medium ${
          isPositive ? "text-green-600" : "text-red-600"
        }`}
      >
        <Icon className="h-3 w-3" />
        {Math.abs(value).toFixed(2)}%
      </span>
    </div>
  );
}

export function MarketHeader({ asset }: { asset: MarketAsset }) {
  const logo = asset.Logo?.find((item) => item?.url);
  const change24h = marketNumber(asset.price_change_24h);
  const change7d = marketNumber(asset.price_change_7d);
  const change30d = marketNumber(asset.price_change_30d);
  const positive = change24h !== null && change24h >= 0;
  const ChangeIcon = positive ? IconArrowUpRight : IconArrowDownRight;
  const symbol = asset.symbol?.toUpperCase() ?? "";

  return (
    <div className="space-y-4 sm:space-y-6 ">
      <div className="rounded-xl border border-gray-200 bg-gray-100 p-4 sm:p-6 shadow-sm text-black">
        {/* Header: Logo + Name + Price */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
          {logo && (
            <Image
              src={normalizeStrapiMediaUrl(logo.url)}
              alt={logo.alternativeText || asset.name}
              width={64}
              height={64}
              className="rounded-full object-contain w-12 h-12 sm:w-16 sm:h-16"
              unoptimized
            />
          )}
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-black">
                {asset.name}
              </h1>
              <span className="inline-flex items-center rounded-md bg-gray-200 px-2 py-0.5 text-xs font-medium uppercase text-gray-700">
                {symbol}
              </span>
              {asset.rank != null && (
                <span className="inline-flex items-center rounded-md border border-gray-300 px-2 py-0.5 text-xs text-gray-700">
                  Rank #{asset.rank}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2">
              <span className="text-2xl sm:text-3xl font-bold text-black">
                {formatMarketPrice(asset.current_price)}
              </span>
              {change24h !== null && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-white ${
                    positive ? "bg-green-500" : "bg-red-500"
                  }`}
                >
                  <ChangeIcon className="h-3 w-3" />
                  {Math.abs(change24h).toFixed(2)}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Two columns */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Price Statistics */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm sm:text-base text-black">
              Price Statistics
            </h4>
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600">24h High</span>
                <span className="font-medium text-black">
                  {formatMarketPrice(asset.high_24h)}
                </span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600">24h Low</span>
                <span className="font-medium text-black">
                  {formatMarketPrice(asset.low_24h)}
                </span>
              </div>

              <div className="border-t border-gray-300 my-2" />

              <PriceChange value={change24h} label="24h Change" />
              <PriceChange value={change7d} label="7d Change" />
              <PriceChange value={change30d} label="30d Change" />
            </div>
          </div>

          {/* Market Data */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm sm:text-base text-black">
              Market Data
            </h4>
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600">Market Cap</span>
                <span className="font-medium text-black">
                  {formatMarketPrice(asset.market_cap)}
                </span>
              </div>
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600">24h Volume</span>
                <span className="font-medium text-black">
                  {formatMarketPrice(asset.volume_24h)}
                </span>
              </div>

              <div className="border-t border-gray-300 my-2" />

              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-gray-600">Circulating</span>
                <span className="font-medium text-black">
                  {formatMarketNumber(asset.circulating_supply, {
                    notation: "compact",
                    maximumFractionDigits: 2,
                  })}
                  {asset.circulating_supply != null ? ` ${symbol}` : ""}
                </span>
              </div>

              {asset.total_supply != null && (
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Total Supply</span>
                  <span className="font-medium text-black">
                    {formatMarketNumber(asset.total_supply, {
                      notation: "compact",
                      maximumFractionDigits: 2,
                    })}{" "}
                    {symbol}
                  </span>
                </div>
              )}

              {asset.max_supply != null && (
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Max Supply</span>
                  <span className="font-medium text-black">
                    {formatMarketNumber(asset.max_supply, {
                      notation: "compact",
                      maximumFractionDigits: 2,
                    })}{" "}
                    {symbol}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}