import React from 'react';

const percent = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 3 });
export const formatReportRate = (rate: number) => percent.format(rate);

export const ReportSection: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section className="report-section">
    <h2>{title}</h2>
    {children}
  </section>
);

export const ReportRows: React.FC<{ rows: { label: string; value: React.ReactNode }[] }> = ({
  rows,
}) => (
  <dl className="report-rows">
    {rows.map((row, index) => (
      <div key={index}>
        <dt>{row.label}</dt>
        <dd>{row.value}</dd>
      </div>
    ))}
  </dl>
);

export const ReportTotal: React.FC<{ label: string; value: React.ReactNode; detail?: string }> = ({
  label,
  value,
  detail,
}) => (
  <div className="report-total">
    <div>
      <p>{label}</p>
      {detail && <small>{detail}</small>}
    </div>
    <strong>{value}</strong>
  </div>
);

export const ReportNotes: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <aside className="report-notes">
    <h2>Catatan perhitungan</h2>
    {children}
  </aside>
);
