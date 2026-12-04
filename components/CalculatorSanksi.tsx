import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportTotal, ReportNotes } from './ReportContent';

import React, { useId, useState, useEffect } from 'react';
import { SANKSI_TYPES, DEFAULT_KMK_RATE } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Siren, RefreshCw, Info, Save, Check, Printer, Copy, Check as CheckIcon, ChevronDown, Calendar, AlertCircle } from './Icons';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

// Helper for currency input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorSanksi: React.FC<Props> = ({ onContextUpdate }) => {
   const inputId = useId();
   const [isReportOpen, setIsReportOpen] = useState(false);
  const [amount, setAmount] = useState(1000000); // Nominal Kurang Bayar
  const [displayAmount, setDisplayAmount] = useState(formatNumberInput(1000000));

  const [sanksiTypeId, setSanksiTypeId] = useState(SANKSI_TYPES[0].id);
  const [kmkRate, setKmkRate] = useState(DEFAULT_KMK_RATE * 100); // Percentage display

  // Dates
  const [dueDate, setDueDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [payDate, setPayDate] = useState<string>(new Date().toISOString().slice(0, 10));

  const [includeAdminFine, setIncludeAdminFine] = useState(false); // Denda Telat Lapor
  const [adminFineAmount, setAdminFineAmount] = useState(100000); // Default 100k (OP)

  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Logic
  const sanksiType = SANKSI_TYPES.find(s => s.id === sanksiTypeId) || SANKSI_TYPES[0];
  const sanksiTypeDescription = sanksiType.label.split(' / ').slice(1).join(' / ');

  // 1. Calculate Months Late
  const start = new Date(dueDate);
  const end = new Date(payDate);

  let monthsLate = 0;
  if (end > start) {
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    // UU KUP: Bagian dari bulan dihitung 1 bulan penuh
    // Approximation: We can use date difference logic.
    // Accurate way: count months crossing. Simplest robust way is diff in months + 1 if days remain.

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    monthsLate = years * 12 + months;
    if (days > 0) monthsLate += 1;

    // If days is negative (e.g. Jan 20 to Feb 10 is < 1 month), the logic handles it?
    // Wait, strict calculation:
    // Date-to-date.
    // Example: Due Jan 10, Pay Feb 11.
    // Jan 10 to Feb 10 = 1 month. + 1 day = 2 months.

    // Let's use a simpler "Ceil of days / 30" approach often used in quick estimations,
    // OR strictly follow strict month logic. Let's do strict month logic.
    // Logic above (years*12 + months) gives calendar month diff.
    // If end day > start day, we entered a new month fraction.
    // if (end.getDate() > start.getDate()) -> this logic is handled by the diff.

    // Correction:
    // Due: 10 Jan. Pay: 12 Feb.
    // Years: 0. Months: 1. Days: 2.
    // Result: 1 + 1 = 2 months. Correct.

    // Due: 10 Jan. Pay: 5 Feb.
    // Years: 0. Months: 1. Days: -5.
    // Result: 1 + 0? No.
    // If days <= 0, it means we haven't crossed the full month boundary of the current month index.
    // But wait, 10 Jan to 5 Feb is < 1 month, so it should be 1 month.

    // Robust logic:
    // 1. Total days.
    // 2. Any positive days = at least 1 month.
    // Let's stick to the years*12 + months logic, but handle the day offset carefully.
    // Actually, simpler:
    // monthDiff = (y2-y1)*12 + (m2-m1).
    // If d2 > d1, monthDiff += 1.
    // But this assumes d2 > d1 means a new month started.
    // Example: 10 Jan to 5 Feb. (0)*12 + (1) = 1. d2(5) > d1(10) is False. Total 1. Correct.
    // Example: 10 Jan to 15 Feb. (0)*12 + (1) = 1. d2(15) > d1(10) is True. Total 2. Correct.

    if (monthsLate < 0) monthsLate = 0;
    // Max duration per UU Cipta Kerja for 'Self Correction' is effectively based on actual months, but usually capped at 24 for STP issuance logic in old rules. New rules allow >24 months for certain cases. We will NOT cap it strictly but warn if > 24.
    if (monthsLate === 0 && diffDays > 0) monthsLate = 1;
  }

  // 2. Calculate Tariff
  // Tarif Bunga = (Suku Bunga Acuan + Uplift) / 12
  const baseRate = kmkRate / 100; // e.g. 0.06
  const uplift = sanksiType.uplift;
  const effectiveMonthlyRate = (baseRate + uplift) / 12;

  // 3. Calculate Fine
  const interestFine = Math.floor(amount * effectiveMonthlyRate * monthsLate);

  const adminFine = includeAdminFine ? adminFineAmount : 0;
  const totalFine = interestFine + adminFine;
  const totalBill = amount + totalFine;

  useEffect(() => {
    onContextUpdate(`
      Kalkulator: Sanksi & Denda Pajak (UU HPP)
      Jenis: ${sanksiType.label}
      Pokok Kurang Bayar: ${formatCurrency(amount)}
      Jatuh Tempo: ${dueDate}
      Tanggal Bayar: ${payDate}
      Terlambat: ${monthsLate} Bulan

      Parameter:
      KMK (Acuan): ${kmkRate}%
      Uplift Factor: ${(uplift*100)}%
      Tarif Per Bulan: ${(effectiveMonthlyRate*100).toFixed(2)}%

      Hasil:
      Sanksi Bunga: ${formatCurrency(interestFine)}
      Denda Admin (Telat Lapor): ${formatCurrency(adminFine)}
      Total Sanksi: ${formatCurrency(totalFine)}
      Total yang Harus Dibayar: ${formatCurrency(totalBill)}
    `);
  }, [amount, dueDate, payDate, sanksiTypeId, kmkRate, includeAdminFine, adminFineAmount, monthsLate, interestFine, totalFine, totalBill, onContextUpdate]);

  useEffect(() => { if (isSaved) setIsSaved(false); }, [amount, dueDate, payDate, sanksiTypeId, kmkRate]);

  const handleReset = () => {
    setAmount(0); setDisplayAmount('');
    setSanksiTypeId(SANKSI_TYPES[0].id);
    setDueDate(new Date().toISOString().slice(0, 10));
    setPayDate(new Date().toISOString().slice(0, 10));
    setIncludeAdminFine(false);
    setIsSaved(false);
  };

  const handleNumberChange = (setter: (v: number) => void, displaySetter: (v: string) => void, val: string) => {
    const cleanVal = val.replace(/[^0-9]/g, '');
    const numVal = cleanVal ? parseInt(cleanVal) : 0;
    setter(numVal);
    displaySetter(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
  };

  const handleSave = () => {
    const details = `
Jenis: ${sanksiType.label}
Pokok Pajak: ${formatCurrency(amount)}
Periode: ${dueDate} s.d. ${payDate} (${monthsLate} Bln)
Tarif Bunga: ${(effectiveMonthlyRate*100).toFixed(2)}% /bln
--------------------------------
Sanksi Bunga: ${formatCurrency(interestFine)}
Denda Admin: ${formatCurrency(adminFine)}
Total Sanksi: ${formatCurrency(totalFine)}
    `.trim();

    saveHistoryItem({
      type: TaxType.SANKSI,
      title: 'Sanksi & Denda',
      summary: `Telat ${monthsLate} Bln - Pokok ${formatCurrency(amount)}`,
      resultAmount: totalFine,
      details: details
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleCopyResult = () => {
    const text = `
Estimasi Sanksi Pajak
------------------
Pokok Kurang Bayar: ${formatCurrency(amount)}
Terlambat: ${monthsLate} Bulan
Tarif Sanksi: ${(effectiveMonthlyRate*100).toFixed(2)}% per bulan

Sanksi Bunga: ${formatCurrency(interestFine)}
Total Tagihan: ${formatCurrency(totalBill)}
    `.trim();

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const LABEL_STYLE = "mb-2 block text-sm font-semibold text-slate-700";
  const INPUT_CONTAINER_STYLE = "relative group";
  const INPUT_FIELD_STYLE = "h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10";
  const INPUT_ICON_STYLE = "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm no-print transition-colors group-focus-within:text-blue-600";

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
      <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
        <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
          <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
            <header className="mb-6 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
                  <Siren size={14} />
                  Sanksi administrasi
                </p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung bunga keterlambatan</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Masukkan pokok pajak dan periode pembayaran untuk melihat estimasi bunga serta denda lapor.</p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset input utama"
                title="Reset input utama"
                className="no-print inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-rotate-45 hover:border-blue-200 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
              >
                <RefreshCw size={17} />
              </button>
            </header>

            <div className="space-y-5">
              <div>
                <label htmlFor={`${inputId}-type`} className={LABEL_STYLE}>Jenis keterlambatan</label>
                <div className="relative">
                  <select
                    id={`${inputId}-type`}
                    value={sanksiTypeId}
                    onChange={(e) => setSanksiTypeId(e.target.value)}
                    className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  >
                    {SANKSI_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>{type.label.split(' / ')[0]}</option>
                    ))}
                  </select>
                  <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Ketentuan: {sanksiTypeDescription || sanksiType.label} · uplift {(uplift * 100)}%.
                </p>
              </div>

              <div>
                <label htmlFor={`${inputId}-amount`} className={LABEL_STYLE}>Pokok pajak kurang bayar</label>
                <div className={INPUT_CONTAINER_STYLE}>
                  <span aria-hidden="true" className={INPUT_ICON_STYLE}>Rp</span>
                  <input
                    id={`${inputId}-amount`}
                    type="text"
                    inputMode="numeric"
                    value={displayAmount}
                    onChange={(e) => handleNumberChange(setAmount, setDisplayAmount, e.target.value)}
                    className={INPUT_FIELD_STYLE}
                    placeholder="0"
                  />
                </div>
              </div>

              <section aria-labelledby={`${inputId}-period-heading`} className="rounded-2xl bg-slate-50/80 p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 id={`${inputId}-period-heading`} className="text-sm font-semibold text-slate-900">Periode pembayaran</h3>
                    <p className="mt-1 text-xs text-slate-500">Bagian dari bulan dihitung sebagai satu bulan.</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${monthsLate > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-200/70 text-slate-600'}`}>
                    {monthsLate > 0 ? <AlertCircle size={13} /> : <Calendar size={13} />}
                    {monthsLate} bulan terlambat
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor={`${inputId}-due`} className={LABEL_STYLE}>Jatuh tempo</label>
                    <input
                      id={`${inputId}-due`}
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="h-12 w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor={`${inputId}-pay`} className={LABEL_STYLE}>Tanggal bayar</label>
                    <input
                      id={`${inputId}-pay`}
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      className="h-12 w-full min-w-0 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
              </section>
            </div>

            <section aria-label="Pengaturan tambahan sanksi" className="no-print mt-6 border-t border-slate-200/80 pt-4">
              <details className="group">
                <summary className="flex cursor-pointer list-none flex-col gap-2 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">Pengaturan tambahan</span>
                    <span className="mt-1 block text-xs text-slate-500">Suku bunga acuan dan denda telat lapor.</span>
                  </span>
                  <span className="flex w-full items-center justify-between gap-2 text-xs font-semibold text-slate-600 sm:w-auto">
                    KMK {kmkRate}% · {includeAdminFine ? 'Denda aktif' : 'Tanpa denda admin'}
                    <ChevronDown size={16} className="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-open:rotate-180" />
                  </span>
                </summary>

                <div className="grid gap-5 pt-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`${inputId}-kmk`} className={LABEL_STYLE}>Suku bunga acuan (KMK)</label>
                    <div className="relative">
                      <input
                        id={`${inputId}-kmk`}
                        type="number"
                        step="0.01"
                        value={kmkRate}
                        onChange={(e) => setKmkRate(parseFloat(e.target.value))}
                        className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-10 text-base font-semibold tabular-nums text-slate-900 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                      />
                      <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">%</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-500">Gunakan suku bunga acuan pada periode yang dihitung.</p>
                  </div>

                  <div>
                    <span className={`${LABEL_STYLE} block`}>Denda telat lapor</span>
                    <button
                      type="button"
                      aria-pressed={includeAdminFine}
                      onClick={() => setIncludeAdminFine(!includeAdminFine)}
                      className={`flex min-h-12 w-full items-center justify-between rounded-2xl border px-4 text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.99] ${
                        includeAdminFine ? 'border-blue-200 bg-blue-50 text-blue-900' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span>{includeAdminFine ? `Aktif · ${formatCurrency(adminFineAmount)}` : 'Tidak dihitung'}</span>
                      <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${includeAdminFine ? 'bg-blue-700' : 'bg-slate-300'}`}>
                        <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${includeAdminFine ? 'translate-x-5' : 'translate-x-0'}`} />
                      </span>
                    </button>
                  </div>
                </div>
              </details>
            </section>
          </section>

          <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
            <section aria-labelledby={`${inputId}-result-heading`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">Ringkasan tagihan</p>
                  <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Total yang harus dibayar</h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopyResult}
                  aria-label={isCopied ? 'Hasil berhasil disalin' : 'Salin hasil perhitungan'}
                  title={isCopied ? 'Tersalin' : 'Salin hasil'}
                  className="no-print inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/90 bg-white/80 text-slate-600 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-105 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
                >
                  {isCopied ? <CheckIcon size={17} className="text-emerald-600" /> : <Copy size={17} />}
                </button>
              </div>

              <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(totalBill)}</p>
              <p className="mt-1 text-xs text-slate-500">Pokok pajak ditambah seluruh sanksi yang dihitung.</p>

              {monthsLate === 0 && dueDate && payDate && (
                <p className="mt-4 flex items-start gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-xs leading-5 text-slate-600">
                  <Info size={15} className="mt-0.5 shrink-0 text-blue-600" />
                  Belum ada keterlambatan berdasarkan tanggal yang dipilih.
                </p>
              )}
              {monthsLate > 24 && (
                <p role="alert" className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  Keterlambatan lebih dari 24 bulan. Periksa kembali aturan dan periode yang berlaku.
                </p>
              )}

              <div className="mt-5 rounded-2xl bg-white/80 p-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian perhitungan</h4>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">Pokok kurang bayar</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">Sanksi bunga · {monthsLate} bulan</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(interestFine)}</dd>
                  </div>
                  {includeAdminFine && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-slate-600">Denda administrasi</dt>
                      <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(adminFine)}</dd>
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                    <dt className="font-semibold text-slate-800">Total sanksi</dt>
                    <dd className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(totalFine)}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-4">
                <dl className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">Tarif bunga per bulan</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{(effectiveMonthlyRate * 100).toFixed(4)}%</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">Jenis keterlambatan</dt>
                    <dd className="text-right font-semibold text-slate-800">{sanksiType.label}</dd>
                  </div>
                </dl>
              </div>

              <div className="no-print mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-report-trigger
                  onClick={() => setIsReportOpen(true)}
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
                  {isSaved ? <CheckIcon size={15} /> : <Save size={15} />}
                  {isSaved ? 'Tersimpan' : 'Simpan'}
                </button>
              </div>
            </section>
          </aside>
        </div>

      </div>

      <CalculationDetails>

               {/* Logic Explanation Block */}
               <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60">
                  <h5 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                     <Info size={16} className="text-blue-600"/>
                     Metode Hitung Sanksi (UU HPP)
                  </h5>
                  <p className="leading-relaxed mb-3">
                     Sanksi administrasi bunga dihitung berdasarkan tarif bunga per bulan yang mengacu pada Suku Bunga Acuan (KMK) ditambah Uplift Factor.
                  </p>
                  <div className="bg-white p-3 rounded-xl border border-slate-200/60 mb-3">
                     <p className="text-xs font-bold text-slate-500 uppercase mb-1">Rumus Tarif Bunga:</p>
                     <code className="text-sm font-bold text-blue-700">
                        (Suku Bunga Acuan + Uplift Factor) / 12
                     </code>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                     <p className="text-xs font-bold text-slate-500 uppercase mb-1">Rumus Sanksi:</p>
                     <code className="text-sm font-bold text-blue-700">
                        Pokok Pajak x Tarif Bunga x Bulan Terlambat
                     </code>
                  </div>
               </div>

               {/* Step 1: Tarif */}
               <div className="relative pl-6 border-l-2 border-slate-200">
                  <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                  <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">1. Penentuan Tarif Sanksi</h5>
                  <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                     <div className="flex justify-between items-center">
                        <span>Suku Bunga Acuan (KMK)</span>
                        <span className="font-bold text-slate-700">{kmkRate}%</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span>Uplift Factor ({sanksiType.label})</span>
                        <span className="font-bold text-slate-700">+ {(uplift * 100)}%</span>
                     </div>
                     <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200/60 pt-2 mt-1">
                        <span>Tarif Bunga Per Bulan</span>
                        <span>{(effectiveMonthlyRate * 100).toFixed(4)}%</span>
                     </div>
                  </div>
               </div>

               {/* Step 2: Durasi */}
               <div className="relative pl-6 border-l-2 border-slate-200">
                  <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                  <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">2. Durasi Keterlambatan</h5>
                  <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                     <div className="flex justify-between items-center">
                        <span>Tanggal Jatuh Tempo</span>
                        <span className="font-bold text-slate-700">{dueDate}</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span>Tanggal Bayar</span>
                        <span className="font-bold text-slate-700">{payDate}</span>
                     </div>
                     <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200/60 pt-2 mt-1">
                        <span>Total Bulan (Dibulatkan Keatas)</span>
                        <span className="text-red-500">{monthsLate} Bulan</span>
                     </div>
                  </div>
               </div>

               {/* Step 3: Final */}
               <div className="relative pl-6 border-l-2 border-slate-200 pt-2">
                  <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                  <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">3. Total Sanksi</h5>
                  <div className="bg-blue-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-blue-100">
                     <div className="flex justify-between items-center">
                        <span>Sanksi Bunga ({formatCurrency(amount)} x {(effectiveMonthlyRate * 100).toFixed(2)}% x {monthsLate})</span>
                        <span className="font-bold text-slate-700">{formatCurrency(interestFine)}</span>
                     </div>
                     {includeAdminFine && (
                         <div className="flex justify-between items-center text-red-500">
                            <span>+ Denda Telat Lapor (Admin)</span>
                            <span className="font-bold">{formatCurrency(adminFine)}</span>
                         </div>
                     )}
                     <div className="flex justify-between items-center border-t border-blue-200 pt-3 mt-1">
                        <span className="text-blue-800 font-bold">Total Sanksi & Denda</span>
                        <span className="font-black text-blue-700 text-lg">{formatCurrency(totalFine)}</span>
                     </div>
                  </div>

         <ReportModal
           isOpen={isReportOpen}
           onClose={() => setIsReportOpen(false)}
           title="Laporan sanksi pajak"
           subtitle={sanksiType.label}
         >
           <ReportTotal label="Total pokok dan sanksi" value={formatCurrency(totalBill)} />
           <ReportSection title="Dasar perhitungan">
             <ReportRows
               rows={[
                 { label: 'Pokok kurang bayar', value: formatCurrency(amount) },
                 { label: 'Jatuh tempo', value: dueDate || '—' },
                 { label: 'Tanggal pembayaran', value: payDate || '—' },
                 { label: 'Keterlambatan', value: `${monthsLate} bulan` },
                 { label: 'Suku bunga acuan (input)', value: `${kmkRate}%` },
                 { label: 'Faktor tambahan', value: `${(uplift * 100).toLocaleString('id-ID')}%` },
                 { label: 'Tarif bunga per bulan', value: `${(effectiveMonthlyRate * 100).toFixed(4)}%` },
               ]}
             />
           </ReportSection>
           <ReportSection title="Rincian tagihan">
             <ReportRows
               rows={[
                 { label: 'Sanksi bunga', value: formatCurrency(interestFine) },
                 { label: 'Denda administrasi', value: formatCurrency(adminFine) },
                 { label: 'Total sanksi', value: formatCurrency(totalFine) },
               ]}
             />
           </ReportSection>
           
           <ReportNotes>
             <p>
               Bunga = pokok kurang bayar × tarif bulanan × bulan keterlambatan. Tarif mengikuti input suku
               bunga acuan pada kalkulator.
             </p>
             <p>Periksa periode dan tarif yang berlaku sebelum menggunakan hasil ini.</p>
           </ReportNotes>
         </ReportModal>
      </div>

      </CalculationDetails>
    </div>
  );
};

export default CalculatorSanksi;
