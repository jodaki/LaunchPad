import { Queue, Worker } from 'bullmq';
import type { Core } from '@strapi/strapi';
import { calculateMarket } from './calculations';

let queue: Queue | undefined;
let worker: Worker | undefined;
let settingsTimer: ReturnType<typeof setInterval> | undefined;
let scheduledHours: number | undefined;
let refreshing = false;

async function refreshSchedule(strapi: Core.Strapi) {
  if (!queue || refreshing) return;
  refreshing = true;
  try {
    const records = await strapi.documents('api::time-update.time-update' as any).findMany({
      sort: 'createdAt:asc' as any,
      limit: 1,
    });
    const value = Number((records[0] as any)?.intervalhours ?? 1);
    const hours = Number.isInteger(value) && value >= 1 && value <= 8760 ? value : 1;
    if (hours === scheduledHours) return;
    await queue.upsertJobScheduler('market-periodic', { every: hours * 3600000 }, {
      name: 'calculate',
      data: {},
      opts: { removeOnComplete: 100, removeOnFail: 100 },
    });
    scheduledHours = hours;
    strapi.log.info('[market] Worker scheduled every ' + hours + ' hour(s)');
  } finally {
    refreshing = false;
  }
}

export async function startMarketWorker(strapi: Core.Strapi) {
  if (!process.env.REDIS_HOST) {
    strapi.log.info('[market] Worker disabled: REDIS_HOST is not set');
    return;
  }
  const connection = {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT || 6379),
    maxRetriesPerRequest: null,
  };
  queue = new Queue('market-calculations', { connection });
  worker = new Worker('market-calculations', async () => {
    await calculateMarket(strapi);
  }, { connection, concurrency: 1 });
  worker.on('failed', (job, error) => strapi.log.error('[market] Job ' + job?.id + ': ' + error.message));
  worker.on('error', (error) => strapi.log.error('[market] Worker: ' + error.message));
  await refreshSchedule(strapi);
  settingsTimer = setInterval(() => {
    void refreshSchedule(strapi).catch((error: Error) => strapi.log.error('[market] Schedule: ' + error.message));
  }, 60000);
  settingsTimer.unref();
}

export async function stopMarketWorker() {
  if (settingsTimer) clearInterval(settingsTimer);
  settingsTimer = undefined;
  await worker?.close();
  await queue?.close();
  worker = undefined;
  queue = undefined;
  scheduledHours = undefined;
}