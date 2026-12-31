import type { Core } from '@strapi/strapi';
import { evaluate } from './expression';

const UID = {
  observation: 'api::price-observation.price-observation',
  formula: 'api::formula.formula',
  state: 'api::price-state.price-state',
  run: 'api::calculation-run.calculation-run',
  result: 'api::calculation-result.calculation-result',
} as const;

type Period = 'day' | 'week' | 'month' | 'year';

// UTC calendar periods, with weeks beginning on Monday.
export function periodBounds(period: Period, now: Date): [Date, Date] {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (period === 'week') start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  if (period === 'month' || period === 'year') start.setUTCDate(1);
  if (period === 'year') start.setUTCMonth(0);
  const end = new Date(start);
  if (period === 'day') end.setUTCDate(end.getUTCDate() + 1);
  if (period === 'week') end.setUTCDate(end.getUTCDate() + 7);
  if (period === 'month') end.setUTCMonth(end.getUTCMonth() + 1);
  if (period === 'year') end.setUTCFullYear(end.getUTCFullYear() + 1);
  return [start, end];
}

async function all(strapi: Core.Strapi, uid: string, params: any) {
  const documents = strapi.documents(uid as any);
  const rows: any[] = [];
  for (let start = 0; ; start += 100) {
    const page = await documents.findMany({ ...params, start, limit: 100 } as any);
    rows.push(...page);
    if (page.length < 100) return rows;
  }
}

async function upsert(strapi: Core.Strapi, uid: string, key: string, data: any) {
  const documents = strapi.documents(uid as any);
  const [existing] = await documents.findMany({ filters: { kay: key }, limit: 1 } as any);
  return existing
    ? documents.update({ documentId: existing.documentId, data } as any)
    : documents.create({ data } as any);
}

export async function calculateMarket(strapi: Core.Strapi) {
  const formulas = await all(strapi, UID.formula, {
    status: 'published', filters: { isActive: true }, populate: ['product_market'],
  });
  for (const formula of formulas) {
    const period = formula.period as Period;
    const product = formula.product_market?.documentId;
    if (!product || !['day', 'week', 'month', 'year'].includes(period)) continue;
    const [start, end] = periodBounds(period, new Date());
    const observations = await all(strapi, UID.observation, {
      filters: {
        obsData: { $gte: start.toISOString(), $lt: end.toISOString() },
        isOutlier: { $ne: true },
        product_market: { documentId: product },
      },
      populate: ['city_market', 'source_market'],
      sort: ['documentId:asc'],
    });
    const groups = new Map<string, { city: string; source: string; prices: number[] }>();
    for (const obs of observations) {
      const city = obs.city_market?.documentId;
      const source = obs.source_market?.documentId;
      const price = Number(obs.unitPrice);
      if (!city || !source || !Number.isSafeInteger(price) || price < 0) continue;
      const key = [product, city, source, period, start.toISOString()].join(':');
      const group = groups.get(key) ?? { city, source, prices: [] };
      group.prices.push(price);
      groups.set(key, group);
    }
    if (!groups.size) continue;
    const run = await strapi.documents(UID.run).create({
      status: 'published',
      data: {
        versionNumber: formula.versionNumber, expressionSnapshot: formula.expression,
        params: { formulaDocumentId: formula.documentId, period },
        formData: start.toISOString(), toData: end.toISOString(),
        runStatus: 'running', startedAt: new Date().toISOString(),
      },
    } as any);
    try {
      for (const [key, group] of groups) {
        const { prices, city, source } = group;
        const sumPrice = prices.reduce((a, b) => a + b, 0);
        if (!Number.isSafeInteger(sumPrice)) throw new Error('Price sum exceeds safe integer range');
        const count = prices.length;
        const minPrice = prices.reduce((a, b) => Math.min(a, b));
        const maxPrice = prices.reduce((a, b) => Math.max(a, b));
        const avgPrice = sumPrice / count;
        const inputs = { sumPrice, count, minPrice, maxPrice, avgPrice, avagPrice: avgPrice };
        await upsert(strapi, UID.state, key, {
          kay: key, period, periodstart: start.toISOString(), sumPrice: String(sumPrice),
          avagPrice: String(Math.round(avgPrice)), minPrice: String(minPrice), maxPrice: String(maxPrice),
          count, product_market: product, city_market: city, source_market: source,
        });
        const value = evaluate(formula.expression, inputs);
        const resultKey = key + ':' + formula.documentId;
        const documents = strapi.documents(UID.result);
        const [existing] = await documents.findMany({ filters: { kay: resultKey }, limit: 1 } as any);
        const data = {
          kay: resultKey, calculation_run: run.documentId, product_market: product,
          city_market: city, periodStart: start.toISOString(), inputs: { ...inputs, sourceMarket: source, formula: formula.documentId },
          value,
        };
        if (existing) await documents.update({ documentId: existing.documentId, status: 'published', data } as any);
        else await documents.create({ status: 'published', data } as any);
      }
      await strapi.documents(UID.run).update({
        documentId: run.documentId, status: 'published',
        data: { runStatus: 'success', finishedAt: new Date().toISOString() },
      } as any);
    } catch (error) {
      await strapi.documents(UID.run).update({
        documentId: run.documentId, status: 'published',
        data: { runStatus: 'failed', finishedAt: new Date().toISOString(), errorText: String(error) },
      } as any);
      throw error;
    }
  }
}
