import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchArticles() {
      try {
        setLoading(true);
        const res = await api.get('/articles');
        setArticles(res.data);
      } catch (err) {
        setError('Unable to reach the Express server (port 5000).');
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  if (loading) return <p>Loading articles from Express...</p>;
  if (error) return <div className="alert-error">Error : {error}</div>;

  return (
    <div className="narrow">
      <h2 className="page-title">Catalogue des Publications Scientifiques</h2>
      <div className="list">
        {articles.map((article) => (
          <div key={article.id} className="card">
            <span className="badge">{article.categorie}</span>
            <h3>{article.titre}</h3>
            <small className="by">Par {article.auteur}</small>
            <Link to={`/articles/${article.id}`} className="read-more">
              Lire l'article complet →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
