import React, { useId, useState } from 'react';
import { ChevronDown, Info } from './Icons';

interface Props {
  title?: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const CalculationDetails: React.FC<Props> = ({
  title = 'Rincian Perhitungan',
  icon = <Info size={16} />,
  defaultOpen = false,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const panelId = useId();
  const buttonId = `${panelId}-button`;

  return (
    <section aria-labelledby={buttonId} className="rounded-3xl border border-slate-200/60 bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        id={buttonId}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="group w-full flex items-center justify-between gap-4 px-5 md:px-6 py-4 text-left hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-blue-600 shrink-0">{icon}</span>
          <h3 className="text-sm md:text-base font-bold text-slate-900">{title}</h3>
        </div>
        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 px-5 md:px-6 pb-7 pt-5">
            <div className="calc-details-content space-y-6">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CalculationDetails;
