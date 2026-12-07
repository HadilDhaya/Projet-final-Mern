import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

// Utilisateurs en mémoire (le mot de passe est stocké haché avec bcrypt)
const users = [
  {
    id: 'u1',
    name: 'Dr. Abdelweheb GUEDDES',
    email: 'etudiant@polytecsousse.tn',
    passwordHash: bcrypt.hashSync('mern2026', 10),
    role: 'author',
  },
];

function signToken(user) {
  return jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, {
    expiresIn: '2h',
  });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  res.status(200).json({ token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/register  (Défi 3 : créer un nouvel auteur)
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email et password sont obligatoires.' });
  }
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
  }
  const user = {
    id: `u${users.length + 1}`,
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'author',
  };
  users.push(user);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

export default router;
