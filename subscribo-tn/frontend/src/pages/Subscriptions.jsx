import { useState, useEffect } from 'react';
import axios from 'axios';

export function Subscriptions() {
  const [subs, setSubs] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3000/api/subscriptions')
      .then(res => setSubs(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Abonnements</h1>
        <p>Suivez les abonnements actifs et expirés.</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ paddingLeft: '24px' }}>Membre</th>
              <th>Formule</th>
              <th>Date de fin</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {subs.map(s => (
              <tr key={s.id}>
                <td style={{ paddingLeft: '24px', fontWeight: 'bold' }}>{s.first_name} {s.last_name}</td>
                <td>
                  <span className="tag" style={{ background: s.color, color: 'white' }}>{s.plan_name}</span>
                </td>
                <td>{s.end_date ? new Date(s.end_date).toLocaleDateString('fr-FR') : (s.sessions_remaining + ' séances')}</td>
                <td>
                   <span className={`status-pill status-${s.status}`}>
                    {s.status === 'active' ? '● Actif' : s.status}
                  </span>
                </td>
              </tr>
            ))}
            {subs.length === 0 && (
              <tr><td colSpan="4" style={{textAlign: 'center', padding: '20px'}}>Aucun abonnement trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
