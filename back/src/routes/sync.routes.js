import { Router } from 'express';
import { getCurrent, getStatus, postSync } from '../controllers/sync.controller.js';
import { requireDashboardOrigin } from '../middlewares/requireDashboardOrigin.js';

const router = Router();

router.post('/', requireDashboardOrigin, postSync); // inicia una sincronización
router.get('/current', getCurrent); // ¿hay una en curso? (para retomarla tras recargar)
router.get('/status/:id', getStatus); // estado real de una ejecución

export default router;
