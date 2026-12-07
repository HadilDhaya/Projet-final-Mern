import 'dotenv/config'; // Ligne 1 : charge GEMINI_API_KEY, JWT_SECRET... depuis .env
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { protect } from './middleware/authMiddleware.js';

const app = express();
const PORT = process.env.PORT || 5000; // Render impose process.env.PORT

// Connexion MongoDB Atlas (optionnelle : sans MONGO_URI, mode mémoire pédagogique)
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Atlas connecté'))
    .catch((err) => console.error('Erreur MongoDB :', err.message));
}

// 1. CORS dynamique : autorise localhost en dev + l'URL Vercel en production (liste blanche)
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Origine bloquee par CORS_ORIGINS'));
    },
  })
);
app.use(express.json());

// Routes d'authentification : POST /api/auth/login et /api/auth/register
app.use('/api/auth', authRoutes);

// Routes IA (proxy BFF Gemini) : POST /api/ai/draft et POST /api/ai/summarize
app.use('/api/ai', aiRoutes);

// 2. Sonde de disponibilité vérifiée par Render à chaque déploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? mongoose.connection.readyState === 1
        ? 'connected'
        : 'connecting'
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// Données en mémoire
let articles = [
  {
    id: 1,
    titre: 'Authentification Stateless JWT dans la Stack MERN',
    categorie: 'Securite',
    auteur: 'Dr. Abdelweheb GUEDDES',
    contenu:
      "Pourquoi les sessions serveur traditionnelles cèdent la place aux jetons JWT signés : le serveur ne conserve aucun état et vérifie la signature à chaque requête.",
  },
  {
    id: 2,
    titre: 'Protection Déclarative avec ProtectedRoute & Outlet',
    categorie: 'Architecture',
    auteur: 'Ing. Mariem K.',
    contenu:
      "Un composant garde lit state.auth.user dans Redux et redirige les visiteurs non connectés vers /login avec <Navigate replace />.",
  },
  {
    id: 3,
    titre: 'Hachage Bcrypt vs Encodage Base64Url',
    categorie: 'BasesDeDonnees',
    auteur: 'Dr. Abdelweheb GUEDDES',
    contenu:
      "Bcrypt est un hachage lent, salé et irréversible pour les mots de passe ; Base64Url n'est qu'un encodage lisible par tous, jamais un mécanisme de sécurité.",
  },
  {
    id: 4,
    titre: 'Sécurisation JWT & Intercepteurs Axios en Production',
    categorie: 'Architecture',
    auteur: 'Dr. Abdelweheb GUEDDES',
    contenu:
      "Chaque mutation POST ou DELETE vérifie désormais le jeton Bearer côté serveur via jwt.verify() avant toute écriture sur MongoDB Atlas.",
  },
];
let nextId = 5;

// Routes publiques (lecture)
app.get('/api/articles', (req, res) => res.status(200).json(articles));

app.get('/api/articles/:id', (req, res) => {
  const article = articles.find((a) => a.id === Number(req.params.id));
  if (!article) return res.status(404).json({ message: 'Article introuvable' });
  res.status(200).json(article);
});

// Routes privées (écriture) : protect exige un jeton Bearer valide
app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'titre et contenu sont obligatoires' });
  }
  const created = {
    id: nextId++,
    titre,
    categorie: categorie || 'Architecture',
    auteur: req.user.name, // rempli depuis le JWT décodé
    contenu,
  };
  articles.push(created);
  res.status(201).json(created);
});

app.delete('/api/articles/:id', protect, (req, res) => {
  const id = Number(req.params.id);
  if (!articles.some((a) => a.id === id)) {
    return res.status(404).json({ message: 'Article introuvable' });
  }
  articles = articles.filter((a) => a.id !== id);
  res.status(200).json({ message: 'Article supprimé', id });
});

// Gestionnaire d'erreurs : origine CORS refusée -> 403 JSON propre (au lieu d'une page HTML 500)
app.use((err, req, res, next) => {
  if (err.message && err.message.includes('CORS_ORIGINS')) {
    return res.status(403).json({ message: err.message });
  }
  next(err);
});

app.listen(PORT, () => {
  console.log(`API Express démarrée sur http://localhost:${PORT} (health : /api/health)`);
});
