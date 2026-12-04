
import React, { useId, useState, useEffect } from 'react';
import { PPH23_RATES } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Info, RefreshCw, Save, Check, Printer } from './Icons';
import PPh23ResultModal from './PPh23ResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

type PPH23SubType = keyof typeof PPH23_RATES;

const PPH23_TYPE_DESCRIPTIONS: Record<PPH23SubType, string> = {
  SERVICE: 'Jasa teknik, manajemen, dan jasa lainnya',
  RENT: 'Sewa harta selain tanah atau bangunan',
  DIVIDEND: 'Dividen',
  ROYALTY: 'Royalti',
  PRIZE: 'Hadiah atau penghargaan'
};

const PPH23_OPTIONS: { id: PPH23SubType; label: string }[] = [
  { id: 'SERVICE', label: 'Jasa' },
  { id: 'RENT', label: 'Sewa harta' },
  { id: 'DIVIDEND', label: 'Dividen' },
  { id: 'ROYALTY', label: 'Royalti' },
  { id: 'PRIZE', label: 'Hadiah' },
];

// Helper for currency input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorPPH23: React.FC<Props> = ({ onContextUpdate }) => {
  const inputId = useId();
  const [amount, setAmount] = useState(10000000);
  const [displayAmount, setDisplayAmount] = useState(formatNumberInput(10000000));
  const [subType, setSubType] = useState<PPH23SubType>('SERVICE');
  const [hasNPWP, setHasNPWP] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // Calculation
  const baseTaxRate = PPH23_RATES[subType];
  const taxRate = baseTaxRate * (hasNPWP ? 1 : 2);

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
            <header className="mb-7 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Pemotongan pajak penghasilan</p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Masukkan nilai bruto</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Isi nilai pembayaran sebelum pajak dan pilih kategori penghasilan yang dipotong.</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50/80 px-3 py-1.5 text-xs font-medium text-blue-800">
                  <Info size={14} className="shrink-0" />
                  PPh 23 dipotong dari pembayaran bruto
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

            <div className="space-y-5">
              <section aria-labelledby={`${inputId}-income-heading`}>
                <div className="mb-4">
                  <h3 id={`${inputId}-income-heading`} className="text-sm font-bold text-slate-900">Pembayaran</h3>
                  <p className="mt-1 text-xs text-slate-500">Masukkan nominal sebelum potongan PPh 23.</p>
                </div>
                <label htmlFor={`${inputId}-amount`} className="mb-2 block text-sm font-semibold text-slate-700">Nilai bruto</label>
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
              </section>

              <div>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div>
                    <h3 id={`${inputId}-subtype-heading`} className="text-sm font-semibold text-slate-800">Kategori pembayaran</h3>
                    <p className="mt-1 text-xs text-slate-500">Pilih jenis penghasilan yang dipotong.</p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-slate-500">Tarif dasar</span>
                </div>
                <div role="group" aria-labelledby={`${inputId}-subtype-heading`} className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-slate-50/80 p-1 sm:grid-cols-3">
                  {PPH23_OPTIONS.map((option) => {
                    const selected = subType === option.id;
                    const optionRate = PPH23_RATES[option.id] * 100;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSubType(option.id)}
                        className={`flex min-h-10 items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98] ${
                          selected
                            ? 'bg-white text-blue-800 shadow-[0_3px_10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
                            : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                        }`}
                      >
                        <span className="min-w-0 text-sm font-semibold">{option.label}</span>
                        <span className={`shrink-0 text-xs font-semibold tabular-nums ${selected ? 'text-blue-700' : 'text-slate-500'}`}>
                          {optionRate.toLocaleString('id-ID')}%
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {subTypeDescription}. Tarif {hasNPWP ? 'normal' : 'dikali 2 karena penerima tanpa NPWP'}: <span className="font-semibold text-slate-700">{(taxRate * 100).toLocaleString('id-ID')}%</span>.
                </p>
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
                    <span className="block text-sm font-semibold text-slate-800">NPWP penerima</span>
                    <span className="mt-1 block text-xs text-slate-500">{hasNPWP ? 'Tarif normal berlaku.' : 'Tanpa NPWP, tarif menjadi 2×.'}</span>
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Hasil estimasi</p>
                <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Potongan PPh 23</h3>
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(taxAmount)}</span>
                <span className="text-sm font-medium text-slate-500">/ transaksi</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">Dipotong dari nilai bruto dan disetorkan oleh pihak pemotong.</p>

              <div className="mt-5 border-t border-slate-200/80 pt-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pembayaran</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-600">Nilai bruto</span>
                    <span className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="min-w-0 text-slate-600">
                      <span className="block">PPh 23 dipotong</span>
                      <span className="mt-1 block text-xs text-slate-500">{subTypeDescription} · {(taxRate * 100).toLocaleString('id-ID')}%</span>
                    </span>
                    <span className="shrink-0 text-right font-medium tabular-nums text-slate-700">− {formatCurrency(taxAmount)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-600">NPWP penerima</span>
                    <span className="text-right font-medium text-slate-700">{hasNPWP ? 'Memiliki NPWP' : 'Tanpa NPWP · tarif 2×'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
                    <span className="font-semibold text-slate-800">Diterima penerima</span>
                    <span className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(netReceived)}</span>
                  </div>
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
            PPh 23 dipotong pihak pembayar dari pembayaran jasa, sewa harta, dividen, royalti, atau hadiah. Potongan ini mengurangi jumlah yang diterima; pihak pemotong menyetorkannya ke negara.
          </p>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
            <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Langkah Perhitungan:</h5>
            <ol className="list-decimal list-inside space-y-2 marker:font-bold marker:text-blue-500">
              <li>Tentukan jenis penghasilan (Jasa/Sewa harta = 2%, Dividen/Royalti/Hadiah = 15%).</li>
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
