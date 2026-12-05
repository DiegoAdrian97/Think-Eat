class ErrorHttp extends Error {
  constructor(status, mensaje, extra = {}) {
    super(mensaje);
    this.status = status;
    this.extra = extra;
  }
}

// Envuelve controladores async para que los errores lleguen al manejador
const async_ = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function noEncontrado(req, res) {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function manejarErrores(err, req, res, next) {
  if (err instanceof ErrorHttp) {
    return res.status(err.status).json({ error: err.message, ...err.extra });
  }
  if (err.name?.startsWith('SequelizeConnection') || err.name === 'SequelizeHostNotFoundError') {
    console.error('[DB] No se pudo conectar a Supabase:', err.message);
    return res.status(503).json({ error: 'No se pudo conectar a la base de datos. Revisá DATABASE_URL y que el proyecto de Supabase no esté pausado.' });
  }
  // Errores del cliente que marca express.json (JSON roto 400, cuerpo muy grande 413)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'El pedido tiene datos inválidos.' });
  }
  // Postgres: texto donde va un número (22P02) o número fuera de rango (22003)
  if (['22P02', '22003'].includes(err.parent?.code)) {
    return res.status(400).json({ error: 'Algún dato no tiene el formato correcto.' });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Ya existe uno con ese nombre.' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Ocurrió un error inesperado en el servidor.' });
}

module.exports = { ErrorHttp, async_, noEncontrado, manejarErrores };
