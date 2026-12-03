import React from 'react';
import { Info } from './Icons';

interface Props {
  title?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const CalculationDetails: React.FC<Props> = ({
  title = 'Rincian Perhitungan',
  icon = <Info size={16} />,
  children,
}) => {
  return (
    <section aria-label={title} className="rounded-3xl border border-slate-200/60 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 md:px-6 pt-5 pb-4">
        <span className="text-blue-600 shrink-0">{icon}</span>
        <h3 className="text-sm md:text-base font-bold text-slate-900">{title}</h3>
      </div>
      <div className="border-t border-slate-100 px-5 md:px-6 pb-7 pt-5">
        <div className="calc-details-content space-y-6">{children}</div>
      </div>
    </section>
  );
};

export default CalculationDetails;
