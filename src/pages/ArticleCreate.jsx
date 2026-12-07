
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('AI & Security');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const navigate = useNavigate();

  // Gemini draft: the Axios interceptor adds the Bearer token automatically
  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Enter a title first.');
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Gemini assistant error.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim() || !contenu.trim()) return;
    try {
      setErreur('');
      await api.post('/articles', { titre, categorie, contenu });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Publication failed.');
    }
  };

  return (
    <form className="form-card form-wide" onSubmit={handleSubmit}>
      <h2>Publish an Article (Gemini Assistant + JWT)</h2>

      <label htmlFor="titre">Article Topic / Title</label>
      <input id="titre" value={titre} onChange={(e) => setTitre(e.target.value)} />

      <label htmlFor="categorie">Category &amp; AI Assistant (Free Tier gemini-3.5-flash-lite)</label>
      <div className="ai-row">
        <input id="categorie" value={categorie} onChange={(e) => setCategorie(e.target.value)} />
        <button type="button" className="btn-ai" onClick={handleGenererIA} disabled={loadingAI}>
          {loadingAI ? 'Generating...' : 'Generate Draft (Gemini)'}
        </button>
      </div>

      <label htmlFor="contenu">Content generated via POST /api/ai/draft (Bearer JWT verified)</label>
      <textarea
        id="contenu"
        rows={5}
        className="ai-textarea"
        value={contenu}
        onChange={(e) => setContenu(e.target.value)}
      />

      {erreur && <p className="error-text">{erreur}</p>}

      <div>
        <button type="submit" className="btn-primary">Publish Article</button>
      </div>
    </form>
  );
}