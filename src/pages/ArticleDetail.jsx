import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Défi 1 : le bouton Supprimer n'apparaît que pour un utilisateur connecté
  const user = useSelector((state) => state.auth.user);

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreurAI, setErreurAI] = useState('');

  useEffect(() => {
    async function fetchOne() {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        setArticle(null);
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id]);

  const handleDelete = async () => {
    await api.delete(`/articles/${id}`); // le jeton Bearer est ajouté par l'intercepteur
    navigate('/articles');
  };

  const handleResumer = async () => {
    try {
      setErreurAI('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data); // { points: [string, string, string], tempsLecture: number }
    } catch (err) {
      setErreurAI(err.response?.data?.message || 'Erreur synthese Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  if (loading) return <p>Loading ...</p>;
  if (!article) return <p>Article not found.</p>;

  return (
    <div className="narrow">
      <Link to="/articles" className="back-link">
        ← Retour au catalogue
      </Link>
      <article className="detail">
        <h1>{article.titre}</h1>
        <small className="meta">
          Catégorie : <strong>{article.categorie}</strong> | Auteur :{' '}
          <strong>{article.auteur}</strong>
        </small>
        <div className="ai-panel">
          <div className="ai-head">
            <strong>Synthèse Express par Gemini</strong>
            <button type="button" className="btn-ai-green" onClick={handleResumer} disabled={loadingAI}>
              {loadingAI ? 'Analyse en cours...' : 'Résumer en 3 points clés'}
            </button>
          </div>
          {erreurAI && <p className="error-text">{erreurAI}</p>}
          {synthese && (
            <>
              <small>Temps de lecture estimé : {synthese.tempsLecture} min</small>
              <ul>
                {synthese.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <p>{article.contenu}</p>
        {user && (
          <div>
            <button type="button" className="btn-danger" onClick={handleDelete}>
              Supprimer cet article
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
