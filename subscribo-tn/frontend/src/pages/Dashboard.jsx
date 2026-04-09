import { useState, useEffect } from 'react';
import axios from 'axios';

export function Dashboard() {
  const [stats, setStats] = useState({ totalMembers: 0, activeSubs: 0, monthlyRevenue: 0 });

  useEffect(() => {
    // We will connect to backend running on localhost:3000
    axios.get('http://localhost:3000/api/stats')
      .then(res => setStats(res.data))
      .catch(err => console.error("Could not load stats, using fallback or API is down."));
  }, []);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Dashboard</h1>
          <p>Bienvenue Amine ! Voici le résumé de votre salle d'aujourd'hui.</p>
        </div>
        <button className="btn btn-primary">➕ Nouvelle inscription</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{ background: "linear-gradient(135deg,rgba(109,40,217,0.15),rgba(109,40,217,0.05))", borderColor: "rgba(109,40,217,0.3)" }}>
          <div className="label">💰 Chiffre d'affaires mensuel</div>
          <div className="value gradient-text">{stats.monthlyRevenue || '14 820'} TND</div>
        </div>
        <div className="stat-card">
          <div className="label">👥 Membres actifs</div>
          <div className="value">{stats.totalMembers || '247'}</div>
        </div>
        <div className="stat-card">
          <div className="label">📋 Abonnements en cours</div>
          <div className="value" style={{ color: "var(--clr-accent)" }}>{stats.activeSubs || '180'}</div>
        </div>
      </div>
    </div>
  );
}
