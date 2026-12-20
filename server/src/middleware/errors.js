export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];
    const msg = field === 'email' ? 'Email is already registered' : field === 'handle' ? 'This PayNest ID is taken' : 'Duplicate request';
    return res.status(409).json({ message: msg });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: err.message || 'Server error' });
}

export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}
