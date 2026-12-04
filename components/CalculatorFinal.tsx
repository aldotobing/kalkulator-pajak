
import React, { useId, useState, useEffect } from 'react';
import { PPH_FINAL_RATES } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Percent, ChevronDown, RefreshCw, Save, Check, Printer } from './Icons';
import PPhFinalResultModal from './PPhFinalResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

const PPH_FINAL_OPTION_LABELS: Record<string, string> = {
  RENT_LAND_BUILDING: 'Sewa tanah / bangunan',
  CONSTRUCTION_SME: 'Konstruksi · kecil',
  CONSTRUCTION_MID_LARGE: 'Konstruksi · menengah/besar',
  SME_TURNOVER: 'UMKM · omzet <Rp4,8M'
};

// Helper for currency input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorFinal: React.FC<Props> = ({ onContextUpdate }) => {
  const inputId = useId();
  const [amount, setAmount] = useState(10000000);
  const [displayAmount, setDisplayAmount] = useState(formatNumberInput(10000000));
  const [subType, setSubType] = useState<string>(PPH_FINAL_RATES[0].id);
  const [isSaved, setIsSaved] = useState(false);

  // Calculation
  const rateObj = PPH_FINAL_RATES.find(r => r.id === subType);
  const taxRate = rateObj ? rateObj.rate : 0;
  const taxAmount = amount * taxRate;
  const netReceived = amount - taxAmount;
  const formattedRate = parseFloat((taxRate * 100).toFixed(2)).toLocaleString('id-ID');

  useEffect(() => {
    onContextUpdate(`
      Kalkulator: PPh Final (4 Ayat 2)
      Nilai Transaksi/Omzet: ${formatCurrency(amount)}
      Kategori: ${rateObj?.label}
      Tarif: ${(taxRate * 100).toFixed(2)}%
      Pajak Terutang: ${formatCurrency(taxAmount)}
    `);
  }, [amount, subType, taxRate, taxAmount, rateObj, onContextUpdate]);

  useEffect(() => { if (isSaved) setIsSaved(false); }, [amount, subType]);

  const handleReset = () => {
    setAmount(0);
    setDisplayAmount('');
    setSubType(PPH_FINAL_RATES[0].id);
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
Nilai Transaksi: ${formatCurrency(amount)}
Tarif: ${(taxRate * 100).toFixed(2)}%
--------------------------------
Pajak Terutang: ${formatCurrency(taxAmount)}
Sisa Setelah Pajak: ${formatCurrency(netReceived)}
    `.trim();

    saveHistoryItem({
      type: TaxType.PPH_FINAL,
      title: 'PPh Final',
      summary: `${rateObj?.label.substring(0, 20)}... - ${formatCurrency(amount)}`,
      resultAmount: taxAmount,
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
                  <Percent size={14} />
                  Pajak penghasilan final
                </p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung PPh Final</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Estimasi pajak final untuk sewa, jasa konstruksi, dan peredaran bruto UMKM.</p>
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
                <label htmlFor={`${inputId}-amount`} className="mb-2 block text-sm font-semibold text-slate-700">Nilai transaksi / omzet bruto</label>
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
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {rateObj?.id === 'SME_TURNOVER'
                    ? 'Masukkan omzet bruto usaha yang menjadi dasar pengenaan pajak.'
                    : 'Masukkan nilai transaksi yang dikenai PPh Final.'}
                </p>
              </div>

              <div>
                <label htmlFor={`${inputId}-category`} className="mb-2 block text-sm font-semibold text-slate-700">Kategori penghasilan</label>
                <div className="relative">
                  <select
                    id={`${inputId}-category`}
                    value={subType}
                    onChange={(e) => setSubType(e.target.value)}
                    className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  >
                    {PPH_FINAL_RATES.map((rate) => (
                      <option key={rate.id} value={rate.id}>{PPH_FINAL_OPTION_LABELS[rate.id] ?? rate.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {rateObj?.label} · Tarif final {formattedRate}%.
                </p>
              </div>
            </div>
          </section>

          <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
            <section aria-labelledby={`${inputId}-result-heading`}>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Estimasi setoran</p>
                <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Pajak final yang disetor</h3>
              </div>

              <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(taxAmount)}</p>
              <p className="mt-1 text-xs text-slate-500">Jumlah yang disetor berdasarkan kategori dan nilai transaksi yang dipilih.</p>

              <div className="mt-5 rounded-2xl bg-white/80 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Tarif final</p>
                    <p className="mt-1 text-xs text-slate-500">{rateObj?.label}</p>
                  </div>
                  <p className="shrink-0 text-base font-bold tabular-nums text-slate-900">{formattedRate}%</p>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3 border-t border-slate-200/80 pt-3 text-sm">
                  <span className="text-slate-600">Nilai transaksi / omzet</span>
                  <span className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-white/80 p-4">
                <p className="text-xs font-semibold text-slate-700">Nilai setelah pajak</p>
                <p className="mt-1 break-words text-xl font-bold tabular-nums text-slate-900">{formatCurrency(netReceived)}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Nilai transaksi dikurangi PPh Final yang disetor.</p>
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
            Sesuai namanya, PPh Final berarti kewajiban pajaknya sudah "selesai" saat itu juga. Anda tidak perlu menghitung ulang pajak ini dalam SPT Tahunan nanti (tidak bisa dikreditkan), cukup dilaporkan saja kalau sudah bayar.
          </p>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Langkah Perhitungan:</h5>
            <ol className="list-decimal list-inside space-y-2 marker:font-bold marker:text-blue-500">
              <li>Ambil <strong>Nilai Transaksi</strong> (seperti nilai sewa bulanan/tahunan) atau <strong>Omzet Bruto</strong> (untuk UMKM).</li>
              <li>Kalikan langsung dengan tarif yang berlaku (Misal: 0.5% untuk UMKM, 10% untuk Sewa Gedung).</li>
              <li>Hasilnya adalah pajak yang harus disetor.</li>
            </ol>
          </div>

          <div className="flex flex-col gap-1 pt-2">
            <span className="text-slate-400 text-xs uppercase font-bold">Rumus Matematika</span>
            <div className="flex justify-between items-baseline">
              <span className="text-slate-600">Nilai Transaksi × Tarif Tertentu</span>
            </div>
            <span className="font-bold text-blue-700 text-right mt-1 block text-lg">
              {formatCurrency(amount)} × {(taxRate * 100).toFixed(2)}% = {formatCurrency(taxAmount)}
            </span>
          </div>
        </div>
      </CalculationDetails>

      <PPhFinalResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={{
          amount,
          categoryLabel: rateObj?.label || '-',
          taxRate,
          taxAmount,
          netReceived
        }}
      />
    </div>
  );
};

export default CalculatorFinal;
