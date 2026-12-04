import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportTotal, ReportNotes } from './ReportContent';

import React, { useId, useState, useEffect } from 'react';
import { PPN_RATE } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Info, RefreshCw, Save, Check, Printer } from './Icons';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

// Helper for currency input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorPPN: React.FC<Props> = ({ onContextUpdate }) => {
  const inputId = useId();
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [amount, setAmount] = useState(10000000); // DPP
  const [displayAmount, setDisplayAmount] = useState(formatNumberInput(10000000));
  const [isSaved, setIsSaved] = useState(false);

  // Calculation
  const taxRate = PPN_RATE;
  const taxAmount = amount * taxRate;
  const totalAmount = amount + taxAmount;
  const formattedRate = (taxRate * 100).toLocaleString('id-ID');

  useEffect(() => {
    onContextUpdate(`
      Kalkulator: PPN (Pajak Pertambahan Nilai)
      Dasar Pengenaan Pajak (DPP): ${formatCurrency(amount)}
      Tarif PPN: ${formattedRate}%
      Nominal PPN: ${formatCurrency(taxAmount)}
      Total Bayar: ${formatCurrency(totalAmount)}
    `);
  }, [amount, taxAmount, totalAmount, onContextUpdate]);

  useEffect(() => {
    if (isSaved) setIsSaved(false);
  }, [amount]);

  const handleReset = () => {
    setAmount(0);
    setDisplayAmount('');
    setIsSaved(false);
  };

  const handleAmountChange = (val: string) => {
    const cleanVal = val.replace(/[^0-9]/g, '');
    const numVal = cleanVal ? parseInt(cleanVal) : 0;
    setAmount(numVal);
    setDisplayAmount(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
  };

  const handleSave = () => {
    const details = `
DPP (Dasar Pengenaan Pajak): ${formatCurrency(amount)}
Tarif PPN: ${formattedRate}%
--------------------------------
Nominal PPN: ${formatCurrency(taxAmount)}
Total Tagihan: ${formatCurrency(totalAmount)}
    `.trim();

    saveHistoryItem({
      type: TaxType.PPN,
      title: 'PPN',
      summary: `DPP ${formatCurrency(amount)}`,
      resultAmount: taxAmount,
      details: details
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
      <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
        <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
          <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
            <header className="mb-7 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Pajak pertambahan nilai</p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Masukkan nilai sebelum PPN</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Isi DPP untuk menghitung nominal PPN dan total pembayaran.</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50/80 px-3 py-1.5 text-xs font-medium text-blue-800">
                  <Info size={14} className="shrink-0" />
                  Tarif kalkulator {formattedRate}%
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset semua input"
                title="Reset semua input"
                className="no-print inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-rotate-45 hover:border-blue-200 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
              >
                <RefreshCw size={17} />
              </button>
            </header>

            <section aria-labelledby={`${inputId}-dpp-heading`}>
              <div className="mb-4">
                <h3 id={`${inputId}-dpp-heading`} className="text-sm font-bold text-slate-900">Dasar pengenaan pajak</h3>
                <p className="mt-1 text-xs text-slate-500">Masukkan harga atau nilai sebelum PPN.</p>
              </div>
              <label htmlFor={`${inputId}-dpp`} className="mb-2 block text-sm font-semibold text-slate-700">Nilai DPP</label>
              <div className="relative group">
                <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                <input
                  id={`${inputId}-dpp`}
                  type="text"
                  inputMode="numeric"
                  value={displayAmount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  placeholder="0"
                />
              </div>
            </section>
          </section>

          <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
            <section aria-labelledby={`${inputId}-result-heading`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Hasil estimasi</p>
              <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Total tagihan termasuk PPN</h3>

              <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(totalAmount)}</span>
                <span className="text-sm font-medium text-slate-500">/ termasuk PPN</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">DPP ditambah nominal PPN.</p>

              <div className="mt-5 border-t border-slate-200/80 pt-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pembayaran</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-600">Dasar pengenaan pajak (DPP)</span>
                    <span className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-600">PPN ({formattedRate}%)</span>
                    <span className="text-right font-medium tabular-nums text-slate-700">+ {formatCurrency(taxAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
                    <span className="font-semibold text-slate-800">Total tagihan</span>
                    <span className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="no-print mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-report-trigger
                  onClick={() => setIsReportOpen(true)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/90 bg-white/70 px-3 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98]"
                >
                  <Printer size={15} />
                  Pratinjau
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaved}
                  className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98] ${
                    isSaved ? 'bg-emerald-600 text-white' : 'bg-blue-700 text-white shadow-[0_8px_20px_rgba(37,99,235,0.2)] hover:bg-blue-800'
                  }`}
                >
                  {isSaved ? <Check size={15} /> : <Save size={15} />}
                  {isSaved ? 'Tersimpan' : 'Simpan'}
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>

      <CalculationDetails>
        <div className="space-y-6">
          <p>
            PPN adalah pajak atas pertambahan nilai barang atau jasa. Kalkulator ini menggunakan DPP sebagai harga sebelum pajak, lalu menambahkan PPN sebesar {formattedRate}% untuk memperkirakan total pembayaran.
          </p>
           
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Langkah Perhitungan:</h5>
            <ol className="list-decimal list-inside space-y-2 marker:font-bold marker:text-blue-500">
              <li>Masukkan <strong>Dasar Pengenaan Pajak (DPP)</strong> atau harga sebelum pajak.</li>
              <li>Kalikan DPP dengan tarif PPN yang digunakan kalkulator <strong>({formattedRate}%)</strong>.</li>
              <li>Nominal PPN adalah DPP dikalikan tarif tersebut.</li>
              <li>Total pembayaran adalah DPP ditambah nominal PPN.</li>
            </ol>
          </div>

          <div className="flex flex-col gap-1 pt-2">
            <span className="text-slate-400 text-xs uppercase font-bold">Rumus Matematika</span>
            <span className="font-bold text-blue-700 text-lg">
              {formatCurrency(amount)} × {formattedRate}% = {formatCurrency(taxAmount)}
            </span>
          </div>

        </div>
      </CalculationDetails>
        <ReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          title="Laporan perhitungan PPN"
          subtitle="Dasar pengenaan pajak dan total pembayaran"
        >
          <ReportTotal label="Total pembayaran termasuk PPN" value={formatCurrency(totalAmount)} />
          <ReportSection title="Data perhitungan">
            <ReportRows
              rows={[
                { label: 'Dasar pengenaan pajak (DPP)', value: formatCurrency(amount) },
                { label: 'Tarif PPN', value: `${(taxRate * 100).toLocaleString('id-ID')}%` },
                { label: 'Nominal PPN', value: formatCurrency(taxAmount) },
              ]}
            />
          </ReportSection>
          
          <ReportNotes>
            <p>
              Total pembayaran = DPP + PPN. Hasil mengikuti nilai dan tarif yang digunakan kalkulator.
            </p>
          </ReportNotes>
        </ReportModal>
    </div>
  );
};

export default CalculatorPPN;
