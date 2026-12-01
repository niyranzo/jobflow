// Error con código HTTP. Los controladores, validadores y servicios lo lanzan
// y el middleware errorHandler lo convierte en una respuesta JSON.
// Su mensaje está pensado para mostrarse en el dashboard, así que se envía tal cual
// (nunca debe contener URLs privadas, claves ni contraseñas).
// "extra" permite añadir campos a la respuesta, por ejemplo { data: { id } }.
export class HttpError extends Error {
  constructor(status, message, extra = undefined) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.extra = extra;
  }
}
