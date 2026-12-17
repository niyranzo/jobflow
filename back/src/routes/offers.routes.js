import { Router } from 'express';
import { deleteOffer, getOffer, listOffers, patchOfferStatus } from '../controllers/offers.controller.js';
import { requireDashboardOrigin } from '../middlewares/requireDashboardOrigin.js';

const router = Router();

router.get('/', listOffers);
router.get('/:id', getOffer);
router.patch('/:id/estado', requireDashboardOrigin, patchOfferStatus);
router.delete('/:id', requireDashboardOrigin, deleteOffer);

export default router;
