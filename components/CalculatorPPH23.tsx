
import React, { useId, useState, useEffect } from 'react';
import { PPH23_RATES } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Building2, ChevronDown, RefreshCw, Save, Check, Printer } from './Icons';
import PPh23ResultModal from './PPh23ResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

const PPH23_TYPE_DESCRIPTIONS: Record<string, string> = {
  SERVICE: 'Jasa teknik, manajemen, dan jasa lainnya',
  RENT: 'Sewa harta selain tanah atau bangunan',
  DIVIDEND: 'Dividen',
  ROYALTY: 'Royalti',
  PRIZE: 'Hadiah atau penghargaan'
};

// Helper for currency input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorPPH23: React.FC<Props> = ({ onContextUpdate }) => {
  const inputId = useId();
  const [amount, setAmount] = useState(10000000);
  const [displayAmount, setDisplayAmount] = useState(formatNumberInput(10000000));
  const [subType, setSubType] = useState<string>('SERVICE');
  const [hasNPWP, setHasNPWP] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // Calculation
  // @ts-ignore
  let taxRate = PPH23_RATES[subType] || 0;
  if (!hasNPWP) taxRate *= 2; // 100% Higher surcharge

  const taxAmount = amount * taxRate;
  const netReceived = amount - taxAmount;
  const subTypeDescription = PPH23_TYPE_DESCRIPTIONS[subType] ?? 'Objek PPh 23';

  useEffect(() => {
    onContextUpdate(`
      Kalkulator: PPh Pasal 23
      Nilai Bruto: ${formatCurrency(amount)}
      Kategori: ${subType}
      Status NPWP: ${hasNPWP ? 'Ada' : 'Tidak Ada (Tarif +100%)'}
      Tarif Efektif: ${(taxRate * 100).toFixed(2)}%
      Potongan Pajak: ${formatCurrency(taxAmount)}
      Diterima Bersih: ${formatCurrency(netReceived)}
    `);
  }, [amount, subType, hasNPWP, taxRate, taxAmount, netReceived, onContextUpdate]);

  useEffect(() => { if (isSaved) setIsSaved(false); }, [amount, subType, hasNPWP]);

  const handleReset = () => {
    setAmount(0);
    setDisplayAmount('');
    setSubType('SERVICE');
    setHasNPWP(true);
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
Kategori: ${subType}
Status NPWP: ${hasNPWP ? 'Ya' : 'Tidak'}
Nilai Bruto: ${formatCurrency(amount)}
Tarif Efektif: ${(taxRate * 100).toFixed(2)}%
--------------------------------
Potongan Pajak: ${formatCurrency(taxAmount)}
Diterima Bersih: ${formatCurrency(netReceived)}
    `.trim();

    saveHistoryItem({
      type: TaxType.PPH23,
      title: 'PPh 23',
      summary: `${subType} - Gross ${formatCurrency(amount)}`,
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
                  <Building2 size={14} />
                  Pemotongan pajak penghasilan
                </p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung potongan PPh 23</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Hitung pajak yang dipotong dari pembayaran jasa, sewa, dividen, royalti, atau hadiah.</p>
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
                <label htmlFor={`${inputId}-amount`} className="mb-2 block text-sm font-semibold text-slate-700">Nilai bruto <span className="font-normal text-slate-500">/ sebelum pajak</span></label>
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
              </div>

              <div>
                <label htmlFor={`${inputId}-subtype`} className="mb-2 block text-sm font-semibold text-slate-700">Jenis objek pajak</label>
                <div className="relative">
                  <select
                    id={`${inputId}-subtype`}
                    value={subType}
                    onChange={(e) => setSubType(e.target.value)}
                    className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="SERVICE">Jasa</option>
                    <option value="RENT">Sewa harta</option>
                    <option value="DIVIDEND">Dividen</option>
                    <option value="ROYALTY">Royalti</option>
                    <option value="PRIZE">Hadiah / penghargaan</option>
                  </select>
                  <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">{subTypeDescription} · Tarif efektif saat ini: {(taxRate * 100).toLocaleString('id-ID')}%{hasNPWP ? '' : ' · tarif naik 100% tanpa NPWP'}.</p>
              </div>

              <div className="no-print">
                <button
                  type="button"
                  role="switch"
                  aria-checked={hasNPWP}
                  onClick={() => setHasNPWP(!hasNPWP)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">Memiliki NPWP</span>
                    <span className="mt-1 block text-xs text-slate-500">{hasNPWP ? 'Ya · tarif normal.' : 'Tidak · tarif naik 100%.'}</span>
                  </span>
                  <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${hasNPWP ? 'bg-blue-700' : 'bg-slate-300'}`}>
                    <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${hasNPWP ? 'translate-x-5' : 'translate-x-0'}`} />
                  </span>
                </button>
              </div>

              <div className="print-only mt-4">
                <span className="text-xs font-bold uppercase text-slate-400">Status NPWP</span>
                <p className="font-bold">{hasNPWP ? 'Memiliki NPWP' : 'Tidak Ada NPWP'}</p>
              </div>
            </div>
          </section>

          <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-span-1 lg:border-l lg:border-t-0">
            <section aria-labelledby={`${inputId}-result-heading`}>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Ringkasan pembayaran</p>
                <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Diterima bersih</h3>
              </div>

              <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(netReceived)}</p>
              <p className="mt-1 text-xs text-slate-500">Perkiraan yang diterima setelah potongan PPh 23.</p>

              <div className="mt-5 rounded-2xl bg-white/80 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Potongan PPh 23</p>
                    <p className="mt-1 text-xs text-slate-500">Tarif efektif {(taxRate * 100).toLocaleString('id-ID')}%</p>
                  </div>
                  <p className="text-right text-base font-bold tabular-nums text-slate-900">{formatCurrency(taxAmount)}</p>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3 border-t border-slate-200/80 pt-3 text-sm">
                  <span className="text-slate-600">Nilai bruto</span>
                  <span className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</span>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3 text-sm">
                  <span className="text-slate-600">Status NPWP</span>
                  <span className="text-right font-semibold text-slate-800">{hasNPWP ? 'Memiliki NPWP' : 'Tanpa NPWP'}</span>
                </div>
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
            PPh 23 adalah pajak yang dipotong langsung saat pembayaran jasa, dividen, atau sewa. Uang yang diterima sudah "bersih" karena pajaknya langsung disetorkan oleh pihak pembayar ke negara.
          </p>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Langkah Perhitungan:</h5>
            <ol className="list-decimal list-inside space-y-2 marker:font-bold marker:text-blue-500">
              <li>Tentukan jenis penghasilan (Sewa/Jasa = 2%, Dividen/Hadiah = 15%).</li>
              <li>Cek apakah penerima penghasilan punya NPWP. Jika <strong>TIDAK</strong>, tarif naik 100% (jadi 2x lipat).</li>
              <li>Kalikan Nilai Bruto tagihan dengan tarif tersebut.</li>
              <li>Kurangi Nilai Bruto dengan pajak untuk mengetahui uang bersih yang diterima.</li>
            </ol>
          </div>

          <div className="flex flex-col gap-1 pt-2">
            <span className="text-slate-400 text-xs uppercase font-bold">Rumus Matematika</span>
            <div className="flex justify-between items-baseline">
              <span className="text-slate-600">Nilai Bruto × Tarif Pajak</span>
              {!hasNPWP && <span className="text-red-500 text-xs font-bold">(+100% Sanksi Non-NPWP)</span>}
            </div>
            <span className="font-bold text-blue-700 text-right mt-1 block text-lg">
              {formatCurrency(amount)} × {(taxRate * 100).toFixed(2)}% = {formatCurrency(taxAmount)}
            </span>
          </div>
        </div>
      </CalculationDetails>

      <PPh23ResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={{
          amount,
          subType,
          hasNPWP,
          taxRate,
          taxAmount,
          netReceived
        }}
      />
    </div>
  );
};

export default CalculatorPPH23;
