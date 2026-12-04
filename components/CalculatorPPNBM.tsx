
import React, { useId, useState, useEffect } from 'react';
import { PPNBM_RATES, PPN_RATE } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Gem, ChevronDown, RefreshCw, Save, Check, Printer } from './Icons';
import PPnBMResultModal from './PPnBMResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

const PPNBM_OPTION_LABELS: Record<string, string> = {
  '10': 'Kendaraan umum / alat rumah tangga',
  '20': 'Hunian mewah',
  '30': 'Peralatan olahraga',
  '40': 'Balon udara / peluru senjata',
  '50': 'Pesawat / helikopter / senjata api',
  '60': 'Motor 250–500 cc',
  '75': 'Kapal pesiar / yacht',
  '95': 'Supercar / kendaraan sangat mewah'
};

// Helper for currency input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorPPNBM: React.FC<Props> = ({ onContextUpdate }) => {
  const inputId = useId();
  const [amount, setAmount] = useState(100000000);
  const [displayAmount, setDisplayAmount] = useState(formatNumberInput(100000000));
  const [subType, setSubType] = useState<string>(PPNBM_RATES[0].id);
  const [includePPN, setIncludePPN] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // Calculation
  const rateObj = PPNBM_RATES.find(r => r.id === subType);
  const ppnbmRate = rateObj ? rateObj.rate : 0;
  const formattedPPnBMRate = (ppnbmRate * 100).toLocaleString('id-ID');
  const formattedPPNRate = (PPN_RATE * 100).toLocaleString('id-ID');

  const ppnbmAmount = amount * ppnbmRate;
  let ppnAmount = 0;
  if (includePPN) {
    ppnAmount = amount * PPN_RATE;
  }

  const totalAmount = amount + ppnbmAmount + ppnAmount;

  useEffect(() => {
    onContextUpdate(`
      Kalkulator: PPnBM (Pajak Barang Mewah)
      Harga Barang: ${formatCurrency(amount)}
      Kategori: ${rateObj?.label}
      Tarif PPnBM: ${(ppnbmRate * 100).toFixed(0)}%
      Nominal PPnBM: ${formatCurrency(ppnbmAmount)}
      ${includePPN ? `PPN (11%): ${formatCurrency(ppnAmount)}` : ''}
      Total Harga Jual: ${formatCurrency(totalAmount)}
    `);
  }, [amount, subType, includePPN, ppnbmRate, ppnbmAmount, ppnAmount, totalAmount, rateObj, onContextUpdate]);

  useEffect(() => { if (isSaved) setIsSaved(false); }, [amount, subType, includePPN]);

  const handleReset = () => {
    setAmount(0);
    setDisplayAmount('');
    setSubType(PPNBM_RATES[0].id);
    setIncludePPN(true);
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
Kategori: ${rateObj?.label}
Harga Barang: ${formatCurrency(amount)}
Tarif PPnBM: ${(ppnbmRate * 100).toFixed(0)}%
--------------------------------
Nominal PPnBM: ${formatCurrency(ppnbmAmount)}
${includePPN ? `PPN (11%): ${formatCurrency(ppnAmount)}` : ''}
Total Harga Jual: ${formatCurrency(totalAmount)}
    `.trim();

    saveHistoryItem({
      type: TaxType.PPNBM,
      title: 'PPnBM',
      summary: `Harga ${formatCurrency(amount)}`,
      resultAmount: ppnbmAmount + ppnAmount,
      details: details
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
      <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
        <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
          <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
            <header className="mb-6 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">
                  <Gem size={14} />
                  Pajak barang mewah
                </p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung PPnBM</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Estimasi pajak penjualan barang mewah, dengan rincian PPnBM dan PPN secara terpisah.</p>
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

            <div className="space-y-5">
              <div>
                <label htmlFor={`${inputId}-amount`} className="mb-2 block text-sm font-semibold text-slate-700">Harga dasar barang</label>
                <div className="relative group">
                  <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                  <input
                    id={`${inputId}-amount`}
                    type="text"
                    inputMode="numeric"
                    value={displayAmount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                    placeholder="0"
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">Masukkan harga barang sebelum PPnBM dan PPN.</p>
              </div>

              <div>
                <label htmlFor={`${inputId}-category`} className="mb-2 block text-sm font-semibold text-slate-700">Kategori barang mewah</label>
                <div className="relative">
                  <select
                    id={`${inputId}-category`}
                    value={subType}
                    onChange={(e) => setSubType(e.target.value)}
                    className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  >
                    {PPNBM_RATES.map((rate) => (
                      <option key={rate.id} value={rate.id}>{PPNBM_OPTION_LABELS[rate.id] ?? rate.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{rateObj?.label} · Tarif PPnBM {formattedPPnBMRate}%.</p>
              </div>

              <div className="no-print">
                <button
                  type="button"
                  role="switch"
                  aria-checked={includePPN}
                  onClick={() => setIncludePPN(!includePPN)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">Sertakan PPN</span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {includePPN ? `PPN ${formattedPPNRate}% dihitung dari harga dasar.` : 'PPN tidak dimasukkan dalam total.'}
                    </span>
                  </span>
                  <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${includePPN ? 'bg-blue-700' : 'bg-slate-300'}`}>
                    <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${includePPN ? 'translate-x-5' : 'translate-x-0'}`} />
                  </span>
                </button>
              </div>
            </div>
          </section>

          <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
            <section aria-labelledby={`${inputId}-result-heading`}>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Ringkasan harga</p>
                <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Total harga setelah pajak</h3>
              </div>

              <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(totalAmount)}</p>
              <p className="mt-1 text-xs text-slate-500">Harga dasar ditambah PPnBM{includePPN ? ' dan PPN' : ''}.</p>

              <div className="mt-5 rounded-2xl bg-white/80 p-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pajak</h4>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">Harga dasar</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">PPnBM · {formattedPPnBMRate}%</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(ppnbmAmount)}</dd>
                  </div>
                  {includePPN && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-slate-600">PPN · {formattedPPNRate}%</dt>
                      <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(ppnAmount)}</dd>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                    <dt className="font-semibold text-slate-800">Pajak tambahan</dt>
                    <dd className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(ppnbmAmount + ppnAmount)}</dd>
                  </div>
                </dl>
              </div>

              <div className="no-print mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-report-trigger
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/90 bg-white/80 px-3 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98]"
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
            PPnBM adalah pajak tambahan khusus untuk barang mewah (mobil sport, apartemen, dll) agar tercipta keadilan. Pajak ini dikenakan bersamaan dengan PPN.
          </p>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Langkah Perhitungan:</h5>
            <ol className="list-decimal list-inside space-y-2 marker:font-bold marker:text-blue-500">
              <li>Hitung <strong>PPnBM</strong>: Kalikan Harga Barang dengan Tarif Barang Mewah (misal 20% atau 50%).</li>
              <li>Hitung <strong>PPN</strong>: Kalikan Harga Barang dengan 11%. (Ingat: PPN dihitung dari harga asli, bukan harga + PPnBM).</li>
              <li>Jumlahkan Harga Barang + PPnBM + PPN untuk mendapatkan harga jual final.</li>
            </ol>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <span className="text-slate-400 text-xs uppercase font-bold">Rumus Matematika</span>
            <div className="flex flex-col gap-1 font-bold text-blue-700 text-right border-t border-slate-200/60 pt-2 text-lg">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans font-normal text-xs">PPnBM:</span>
                <span>{formatCurrency(amount)} × {(ppnbmRate * 100).toFixed(0)}% = {formatCurrency(ppnbmAmount)}</span>
              </div>
              {includePPN && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans font-normal text-xs">PPN:</span>
                  <span>{formatCurrency(amount)} × 11% = {formatCurrency(ppnAmount)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CalculationDetails>

      <PPnBMResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={{
          amount,
          categoryLabel: rateObj?.label || '-',
          ppnbmRate,
          ppnbmAmount,
          includePPN,
          ppnAmount,
          totalAmount
        }}
      />
    </div>
  );
};

export default CalculatorPPNBM;
