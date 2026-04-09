import { useState, useEffect } from 'react';
import axios from 'axios';

export function Members() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3000/api/members')
      .then(res => setMembers(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Membres</h1>
          <p>Gérez vos clients et leurs adhésions.</p>
        </div>
        <button className="btn btn-primary">➕ Ajouter un membre</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ paddingLeft: '24px' }}>Membre</th>
              <th>Téléphone</th>
              <th>Email</th>
              <th>Rejoint le</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {members.map(m => (
              <tr key={m.id}>
                <td style={{ paddingLeft: '24px', fontWeight: 'bold' }}>{m.first_name} {m.last_name}</td>
                <td>{m.phone}</td>
                <td>{m.email}</td>
                <td>{new Date(m.join_date).toLocaleDateString('fr-FR')}</td>
                <td>
                  <span className={`status-pill status-${m.status}`}>
                    {m.status === 'active' ? '● Actif' : '● Inactif'}
                  </span>
                </td>
              </tr>
            ))}
            {members.length === 0 && (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '20px'}}>Aucun membre trouvé ou base non connectée.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
