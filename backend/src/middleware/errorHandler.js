export function notFound(req, res) {
  res.status(404).json({ message: 'Ресурс не найден' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  const message = err.status ? err.message : 'Внутренняя ошибка сервера';
  console.error(err);
  res.status(status).json({ message });
}
