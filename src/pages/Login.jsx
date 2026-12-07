import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Login() {
  const [email, setEmail] = useState('etudiant@polytecsousse.tn');
  const [password, setPassword] = useState('mern2026');
  const [erreur, setErreur] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      const res = await api.post('/auth/login', { email, password });
      // Envoie { token, user } au reducer authSlice (visible dans Redux DevTools)
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user }));
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Invalid credentials.');
    }
  };

  return (
    <form className="form-card form-login" onSubmit={handleSubmit}>
      <h2>Connexion au Portail</h2>

      <label htmlFor="email">Adresse Email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

      <label htmlFor="password">Mot de passe</label>
      <input
        id="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {erreur && <p className="error-text">{erreur}</p>}

      <button type="submit" className="btn-primary btn-block">
        Se connecter
      </button>

      <p className="form-foot">
        Pas encore de compte ? <Link to="/register">Créer un compte auteur</Link>
      </p>
    </form>
  );
}
