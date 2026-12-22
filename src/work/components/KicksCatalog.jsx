import React, { useState } from 'react';
import './kicks-catalog.css';

// The December 22 snapshot counts listing IDs within a sport, not distinct shoes.
const catalog = [
  ['Hiking', 2522, 1050],
  ['Basketball', 1457, 517],
  ['Running', 220, 203],
  ['Soccer', 187, 187],
  ['Padel', 69, 69],
  ['Training', 44, 44],
  ['Pickleball', 42, 42],
  ['Tennis', 12, 12],
];
const maxOffers = Math.max(...catalog.map(row => row[1]));
const format = new Intl.NumberFormat('en-US');

export default function KicksCatalog() {
  const [share, setShare] = useState(false);
  return (
    <section className="s-kicks-catalog" aria-label="Kicks Spy availability by sport">
      <div className="s-kicks-toolbar">
        <h3>Catalog on December 22, 2026</h3>
        <div className="viewSwitch" role="group" aria-label="Chart scale">
          {['Offer count', 'Verified share'].map((item, i) => (
            <button type="button" key={item}
              aria-pressed={share === Boolean(i)} onClick={() => setShare(Boolean(i))}>{item}</button>
          ))}
        </div>
      </div>
      <table>
        <thead><tr><th scope="col">Sport</th><th scope="col">Listed</th><th scope="col">Verified</th>
          <th scope="col" aria-live="polite">{share ? 'Share' : 'Offers'}</th></tr></thead>
        <tbody>{catalog.map(([name, total, verified]) => (
          <tr key={name}>
            <th scope="row">{name}</th><td>{format.format(total)}</td><td>{format.format(verified)}</td>
            <td>
              <div className="s-kicks-series">
                <span aria-hidden="true" style={{ width: (share ? 100 : total * 100 / maxOffers) + '%' }}>
                  <span style={{ width: verified * 100 / total + '%' }} />
                </span>
                {share && <span>{Number((100 * verified / total).toFixed(1))}%</span>}
              </div>
            </td>
          </tr>
        ))}</tbody>
      </table>
      <p>The dark bar counts offers with a confirmed size and a positive price in the previous 24 hours. The full bar includes all offers in that sport.</p>
    </section>
  );
}
