import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <section className="hero">
      <h2>404 – Page introuvable</h2>
      <p>Cette adresse ne correspond à aucune route de l'application.</p>
      <button className="btn-primary" onClick={() => navigate(-1)}>
        ← Retour
      </button>
    </section>
  );
}
