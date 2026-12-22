import React, { useState } from 'react';
import './loan-demo.css';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dollars = value => usd.format(value / 100);
function estimate(amount, months) {
  const rate = .099 / 12;
  const principal = amount * 100;
  const payment = Math.round(principal * rate / (1 - (1 + rate) ** -months));
  let remaining = principal;
  let interest = 0;
  for (let month = 0; month < months; month++) {
    const charge = Math.round(remaining * rate);
    interest += charge;
    remaining += charge - payment;
  }
  return { payment, interest, total: principal + interest, last: payment + remaining };
}

function Slider({ label, min, max, step, value, onValue, format }) {
  return (
    <label className="loan-control">
      <span>{label}<b>{format(value)}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label}
        aria-valuetext={format(value)} onChange={e => onValue(Number(e.target.value))}
        style={{ '--stop': (value - min) / (max - min) * 100 + '%' }} />
      <span aria-hidden="true">{format(min)}<span>{format(max)}</span></span>
    </label>
  );
}

export default function LoanDemo() {
  const [amount, setAmount] = useState(12000);
  const [term, setTerm] = useState(24);
  const [budget, setBudget] = useState(false);
  const result = estimate(amount, term);
  const [preferred, setPreferred] = useState(result.payment);
  const money = value => '$' + value.toLocaleString('en-US');
  const months = value => value + ' months';
  const paymentAt = index => dollars(estimate(amount, 72 - index).payment);
  function changeAmount(value) {
    if (budget) {
      // Keep the preferred monthly payment, choosing the shortest term that fits.
      let months = 12;
      while (months < 60 && estimate(value, months).payment > preferred) months++;
      setTerm(months);
    }
    setAmount(value);
  }
  return (
    <div className="loan-demo" role="group" aria-label="Interactive equipment loan example">
      <div className="loan-panel">
        <div className="loan-inputs">
          <h3>Equipment loan</h3>
          <div className="loan-tabs">
            <button type="button" aria-pressed={!budget} onClick={() => setBudget(false)}>By term</button>
            <button type="button" aria-pressed={budget} onClick={() => { setPreferred(result.payment); setBudget(true); }}>By payment</button>
          </div>
          <Slider label="Loan amount" min={2000} max={30000} step={500} value={amount} onValue={changeAmount} format={money} />
          <Slider label={budget ? 'Monthly payment' : 'Term'} min={12} max={60} step={1}
            value={budget ? 72 - term : term} onValue={n => {
              const next = budget ? 72 - n : n;
              setTerm(next);
              setPreferred(estimate(amount, next).payment);
            }} format={budget ? paymentAt : months} />
        </div>
        <div className="loan-result" aria-live="polite" aria-atomic="true">
          <span>{budget ? 'Loan term' : 'Monthly payment'}</span>
          <strong>{budget ? months(term) : dollars(result.payment)}</strong>
          <dl>
            <div><dt>{budget ? 'Monthly payment' : 'Term'}</dt><dd>{budget ? dollars(result.payment) : months(term)}</dd></div>
            <div><dt>Annual rate</dt><dd>9.9%</dd></div>
            <div><dt>Interest</dt><dd>{dollars(result.interest)}</dd></div>
            <div><dt>Final payment</dt><dd>{dollars(result.last)}</dd></div>
            <div><dt>Total repayment</dt><dd>{dollars(result.total)}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
