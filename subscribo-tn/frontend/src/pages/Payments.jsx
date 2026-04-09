import { useState, useEffect } from 'react';
import axios from 'axios';

export function Payments() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3000/api/payments')
      .then(res => setPayments(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Paiements</h1>
        <p>Historique de toutes les transactions (Flouci, Konnect, Cash).</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ paddingLeft: '24px' }}>Membre</th>
              <th>Montant</th>
              <th>Méthode</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id}>
                <td style={{ paddingLeft: '24px', fontWeight: 'bold' }}>{p.first_name} {p.last_name}</td>
                <td style={{ color: 'var(--clr-accent)', fontWeight: 'bold' }}>{p.amount} TND</td>
                <td>{p.method}</td>
                <td>{new Date(p.payment_date).toLocaleString('fr-FR')}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr><td colSpan="4" style={{textAlign: 'center', padding: '20px'}}>Aucun paiement trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
