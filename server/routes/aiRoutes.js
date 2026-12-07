import express from 'express';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle, TONS } from '../services/geminiService.js';

const router = express.Router();

// Défi 2 : anti-abus, 10 requêtes par minute et par IP sur /draft (protège le quota Gemini)
const draftLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de requetes IA : reessayez dans une minute.' },
});

// 1. POST /api/ai/draft (protégée par le middleware JWT protect de la Séance 8)
router.post('/draft', draftLimiter, protect, async (req, res) => {
  const { titre, ton } = req.body;
  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  if (ton !== undefined && !TONS[ton]) {
    return res.status(400).json({ message: 'Ton invalide (academique, vulgarisation, synthetique).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim(), ton);
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('Gemini error (draft):', err.message); // <-- affiche la vraie cause dans le terminal
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// 2. POST /api/ai/summarize (synthèse JSON en 3 points clés pour ArticleDetail.jsx)
router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error('Gemini error (summarize):', err.message); // <-- affiche la vraie cause dans le terminal
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;