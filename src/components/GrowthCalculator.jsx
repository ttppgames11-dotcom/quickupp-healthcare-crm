import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function GrowthCalculator() {
  const [budget, setBudget] = useState(75000);
  const [cpl, setCpl] = useState(450);
  const [convRate, setConvRate] = useState(32);

  const enquiries = Math.max(1, Math.round(budget / Math.max(100, cpl)));
  const appointments = Math.max(1, Math.round((enquiries * convRate) / 100));

  return (
    <section id="growth-calculator" className="section section--clinical" aria-labelledby="calc-heading">
      <div className="container calc-layout">
        <div>
          <span className="section-eyebrow">Plan Your Growth</span>
          <h2 id="calc-heading" className="section-heading">Understand What Your Marketing Budget Could Generate.</h2>
          <p className="section-subtitle" style={{ marginBottom: 24 }}>
            Explore an illustrative projection using your estimated advertising budget and enquiry conversion assumptions.
          </p>

          <div className="calc-controls-card">
            <div className="calc-slider-group">
              <div className="calc-slider-header">
                <label className="form-label" htmlFor="calc-budget">Monthly Advertising Budget</label>
                <strong style={{ color: 'var(--cobalt-600)' }}>&#8377;{budget.toLocaleString('en-IN')}</strong>
              </div>
              <input id="calc-budget" type="range" min="25000" max="500000" step="5000" value={budget} onChange={(e) => setBudget(Number(e.target.value))} style={{ width: '100%' }} />
            </div>

            <div className="calc-slider-group">
              <div className="calc-slider-header">
                <label className="form-label" htmlFor="calc-cpl">Estimated Cost Per Enquiry</label>
                <strong style={{ color: 'var(--cobalt-600)' }}>&#8377;{cpl.toLocaleString('en-IN')}</strong>
              </div>
              <input id="calc-cpl" type="range" min="200" max="1500" step="25" value={cpl} onChange={(e) => setCpl(Number(e.target.value))} style={{ width: '100%' }} />
            </div>

            <div className="calc-slider-group">
              <div className="calc-slider-header">
                <label className="form-label" htmlFor="calc-conv">Enquiry-to-Appointment Rate</label>
                <strong style={{ color: 'var(--teal-600)' }}>{convRate}%</strong>
              </div>
              <input id="calc-conv" type="range" min="10" max="60" step="1" value={convRate} onChange={(e) => setConvRate(Number(e.target.value))} style={{ width: '100%' }} />
            </div>
          </div>
        </div>

        <div className="calc-results-card">
          <div className="calc-results-card__eyebrow">Illustrative Monthly Projection</div>
          <div className="calc-results-grid">
            <div className="calc-metric-box">
              <div className="calc-metric-box__num">{enquiries}</div>
              <div className="calc-metric-box__label">Estimated Enquiries / mo</div>
            </div>
            <div className="calc-metric-box calc-metric-box--teal">
              <div className="calc-metric-box__num">{appointments}</div>
              <div className="calc-metric-box__label">Estimated Appointments / mo</div>
            </div>
          </div>
          <Link to="/free-audit" className="btn btn--teal btn--lg btn--block" style={{ marginTop: 18 }}>
            Discuss My Growth Plan &rarr;
          </Link>
          <p style={{ fontSize: '0.76rem', color: '#94A3B8', marginTop: 12, lineHeight: 1.5 }}>
            Disclaimer: Figures above are illustrative scenario estimates based on assumed cost-per-enquiry and clinic follow-up conversion assumptions, not guaranteed campaign performance.
          </p>
        </div>
      </div>
    </section>
  );
}
