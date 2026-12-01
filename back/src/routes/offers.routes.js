import { Router } from 'express';
import { listOffers, getOffer } from '../controllers/offers.controller.js';

const router = Router();

router.get('/', listOffers);
router.get('/:id', getOffer);

export default router;
