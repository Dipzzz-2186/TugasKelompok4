const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'si_ami_dev_secret';

/**
 * Verifies the Bearer JWT token and attaches `req.user`.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
}

/**
 * Restricts route access to specific user roles.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Anda tidak memiliki izin untuk aksi ini.' });
    }
    next();
  };
}

module.exports = { authenticate, authorize, JWT_SECRET };
