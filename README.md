# mon-portail-jwt-tp9 — MERN Séance 9 (Finale)

Suite directe du projet de la séance 8 (React + Redux Toolkit + JWT) : ajout d'un assistant
**Google Gemini** isolé côté Express (pattern BFF) et préparation au **déploiement cloud**
(MongoDB Atlas, Render, Vercel).

## Démarrage local (2 terminaux)
1. `npm install`
2. Copier `.env.example` en `.env` et renseigner `GEMINI_API_KEY` (clé gratuite : https://aistudio.google.com/apikey).
   Sans clé, le serveur passe automatiquement en **mode démo hors-ligne**.
3. Terminal 1 : `npm run server` → http://localhost:5000/api/health
4. Terminal 2 : `npm run dev`    → http://localhost:5173

Compte de test : `etudiant@polytecsousse.tn` / `mern2026`

## Ce qui est ajouté par rapport au TP8
| Fichier | Rôle |
|---|---|
| `server/services/geminiService.js` | Prompt structuré (ROLE / PUBLIC / FORMAT / TACHE / SECURITE) + appel `@google/genai` ; sortie JSON structurée pour la synthèse |
| `server/routes/aiRoutes.js` | `POST /api/ai/draft` (protégée par `protect`, limitée à 10 req/min/IP) et `POST /api/ai/summarize` |
| `server/server.js` | `dotenv/config`, montage `/api/ai`, CORS à liste blanche (`CORS_ORIGINS`), sonde `GET /api/health`, `process.env.PORT`, connexion Atlas optionnelle |
| `src/pages/ArticleCreate.jsx` | Bouton « Générer brouillon (Gemini) », menu de ton (Défi 1) |
| `src/pages/ArticleDetail.jsx` | Panneau « Synthèse Express par Gemini » (3 points clés) |
| `src/services/api.js` | `baseURL` dynamique via `VITE_API_URL` |
| `vercel.json` | Réécriture SPA : `/(.*)` → `/index.html` (évite le 404 au F5) |
| `.gitignore`, `.env.example` | `.env` jamais commité |

## Défis
- Défi 1 (ton dynamique) : fait. Liste blanche côté serveur (`academique`, `vulgarisation`, `synthetique`).
- Défi 2 (anti-abus) : fait, `express-rate-limit`, 10 requêtes/minute/IP sur `/api/ai/draft` (réponse 429).
- Défi 3 (déploiement réel) : à réaliser avec vos comptes — voir ci-dessous.

## Déploiement (Défi 3)
Variables Render : `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGINS` (= `http://localhost:5173,https://<votre-app>.vercel.app`).
Render : Build `npm install`, Start `node server/server.js`, Health Check Path `/api/health`.
Vercel : Framework Vite, variable `VITE_API_URL=https://<votre-api>.onrender.com/api`.

- URL API (Render) : _à compléter_ → `/api/health`
- URL Front (Vercel) : _à compléter_
