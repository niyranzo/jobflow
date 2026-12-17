// Controlador de ofertas: valida la entrada, llama al servicio y responde.
// (Express 5 envía automáticamente al errorHandler cualquier error de una función async.)
import { HttpError } from '../errors/HttpError.js';
import { parseListQuery, parseOfferId, parseStatusBody } from '../validators/offers.validator.js';
import { getOffers, getOfferById } from '../services/offers.service.js';
import { deleteOfferById, setOfferStatus } from '../services/offers.write.service.js';

export async function listOffers(req, res) {
  const filters = parseListQuery(req.query);
  res.json(await getOffers(filters));
}

export async function getOffer(req, res) {
  const id = parseOfferId(req.params.id);
  const offer = await getOfferById(id);
  if (!offer) throw new HttpError(404, 'Oferta no encontrada.');
  res.json({ data: offer });
}

export async function patchOfferStatus(req, res) {
  const id = parseOfferId(req.params.id);
  const updated = await setOfferStatus(id, parseStatusBody(req.body));
  if (!updated) throw new HttpError(404, 'Oferta no encontrada.');
  res.json({ data: updated });
}

export async function deleteOffer(req, res) {
  const id = parseOfferId(req.params.id);
  if (!(await deleteOfferById(id))) throw new HttpError(404, 'La oferta ya no existe.');
  res.json({ data: { id } });
}
