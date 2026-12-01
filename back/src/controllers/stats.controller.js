import { getStats } from '../services/stats.service.js';

export async function getStatsController(req, res) {
  res.json({ data: await getStats() });
}
