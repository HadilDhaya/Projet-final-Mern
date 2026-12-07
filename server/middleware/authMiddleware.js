import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET || 'polytech_mern_2026_secret_key';

// Middleware "protect" : vérifie le jeton Bearer envoyé par le client
export function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied : missing JWT token.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next(); // Jeton valide -> on continue vers la route
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired JWT token.' });
  }
}
