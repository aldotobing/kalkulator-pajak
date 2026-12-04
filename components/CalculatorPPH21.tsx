
import React, { useId, useState, useEffect } from 'react';
import { PPh21State, MaritalStatus, TaxType, PPh21Method } from '../types';
import { calculatePPh21, formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { Banknote, RefreshCw, Info, Save, Printer, Copy, Check as CheckIcon, CalendarDays, Wallet, Heart, ChevronDown } from './Icons';
import TaxResultModal from './TaxResultModal';
import PayslipModal from './PayslipModal';
import CalculationDetails from './CalculationDetails';

interface Props {
   onContextUpdate: (ctx: string) => void;
}

const DEFAULT_FORM_STATE: PPh21State = {
   grossSalary: 15000000,
   allowance: 0,
   thrBonus: 0,
   maritalStatus: MaritalStatus.TK,
   children: 0,
   hasNPWP: true,
   payPeriod: 'MONTHLY',
   includeBiayaJabatan: true,
   includeJKK_JKM: false,
   method: PPh21Method.GROSS,
   zakat: 0,
   manualPensionFee: 0
};

// Helper for currency input display
const formatNumberInput = (value: number) => {
   if (value === 0) return '';
   return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorPPH21: React.FC<Props> = ({ onContextUpdate }) => {
   const inputId = useId();
   const [formState, setFormState] = useState<PPh21State>(DEFAULT_FORM_STATE);
   const [result, setResult] = useState<ReturnType<typeof calculatePPh21> | null>(null);
   const [isSaved, setIsSaved] = useState(false);
   const [isCopied, setIsCopied] = useState(false);
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [isPayslipModalOpen, setIsPayslipModalOpen] = useState(false);

   // Local state for input display to handle formatting while typing
   const [displayValues, setDisplayValues] = useState({
      grossSalary: formatNumberInput(DEFAULT_FORM_STATE.grossSalary),
      allowance: formatNumberInput(DEFAULT_FORM_STATE.allowance),
      thrBonus: formatNumberInput(DEFAULT_FORM_STATE.thrBonus),
      zakat: formatNumberInput(DEFAULT_FORM_STATE.zakat),
      manualPensionFee: formatNumberInput(DEFAULT_FORM_STATE.manualPensionFee),
   });

   useEffect(() => {
      const res = calculatePPh21(formState);
      setResult(res);

      const ctx = `
      Kalkulator PPh 21 (Karyawan - PP 58/2023)
      Metode: ${formState.method === PPh21Method.GROSS ? 'Gross (Potong Gaji)' : 'Gross Up (Ditanggung Kantor)'}
      Status: ${formState.maritalStatus}/${formState.children} (TER ${res.terCategory})
      NPWP: ${formState.hasNPWP ? 'Ya' : 'Tidak'}
      Gaji Pokok: ${formatCurrency(formState.grossSalary)}
      Tunjangan: ${formatCurrency(formState.allowance)}
      THR/Bonus: ${formatCurrency(formState.thrBonus)}
      
      Pengurang Tahunan:
      Biaya Jabatan: ${formatCurrency(res.biayaJabatan)}
      Iuran Pensiun: ${formatCurrency(res.pensionDeduction * 12)}
      Zakat/Sumbangan: ${formatCurrency(formState.zakat * 12)}
      
      Hasil Perhitungan (Bulanan TER):
      Tarif TER: ${(res.terRate! * 100).toFixed(2)}%
      ${formState.method === PPh21Method.GROSS_UP ? `Tunjangan Pajak: ${formatCurrency(res.taxAllowance)}` : ''}
      Pajak Bulan Ini (Jan-Nov): ${formatCurrency(res.monthlyTax)}
      
      Estimasi Akhir Tahun (Pasal 17):
      Pajak Terutang (Thn): ${formatCurrency(res.annualTax)}
      Tagihan Desember (Kurang Bayar): ${formatCurrency(res.taxDecember)}
    `;
      onContextUpdate(ctx);
   }, [formState, onContextUpdate]);

   useEffect(() => {
      if (isSaved) setIsSaved(false);
   }, [formState]);

   const handleReset = () => {
      setFormState({
         ...DEFAULT_FORM_STATE,
         grossSalary: 0,
         allowance: 0,
         thrBonus: 0,
         zakat: 0,
         manualPensionFee: 0
      });
      setDisplayValues({
         grossSalary: '',
         allowance: '',
         thrBonus: '',
         zakat: '',
         manualPensionFee: ''
      });
      setIsSaved(false);
   };

   const handleSave = () => {
      if (!result) return;

      const details = `
Metode: ${formState.method === PPh21Method.GROSS ? 'Gross' : 'Gross Up'}
Status: ${formState.maritalStatus}/${formState.children} (TER ${result.terCategory})
Gaji Pokok: ${formatCurrency(formState.grossSalary)}
Tunjangan: ${formatCurrency(formState.allowance)}
Zakat: ${formatCurrency(formState.zakat)}
THR/Bonus: ${formatCurrency(formState.thrBonus)}
--------------------------------
${formState.method === PPh21Method.GROSS_UP ? `Tunjangan Pajak (Bulanan): ${formatCurrency(result.taxAllowance)}\n` : ''}Pajak TER (${(result.terRate! * 100).toFixed(2)}%): ${formatCurrency(result.monthlyTax)}
Est. Pajak Tahunan: ${formatCurrency(result.annualTax)}
Pajak Desember (Sisa): ${formatCurrency(result.taxDecember)}
    `.trim();

      saveHistoryItem({
         type: TaxType.PPH21,
         title: `PPh 21 ${formState.method === PPh21Method.GROSS ? '(Gross)' : '(Gross Up)'}`,
         summary: `Gaji ${formatCurrency(formState.grossSalary)}, ${formState.maritalStatus}/${formState.children}`,
         resultAmount: result.monthlyTax,
         details: details
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
   };

   const handleCopyResult = () => {
      if (!result) return;
      const text = `
Perhitungan PPh 21 (TER 2024)
------------------
Gaji + Tunjangan: ${formatCurrency(formState.grossSalary + formState.allowance)}
Status: ${formState.maritalStatus}/${formState.children}
${formState.method === PPh21Method.GROSS_UP ? `Tunjangan Pajak: ${formatCurrency(result.taxAllowance)}\n` : ''}
Pajak Bulan Ini (TER ${(result.terRate! * 100).toFixed(2)}%): ${formatCurrency(result.monthlyTax)}
Estimasi Setahun: ${formatCurrency(result.annualTax)}
    `.trim();

      navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
   };

   const handleInputChange = (key: keyof PPh21State, value: any) => {
      setFormState(prev => ({ ...prev, [key]: value }));
   };

   const handleNumberChange = (key: keyof typeof displayValues, value: string) => {
      const cleanVal = value.replace(/[^0-9]/g, '');
      const formatted = cleanVal ? new Intl.NumberFormat('id-ID').format(parseInt(cleanVal)) : '';
      setDisplayValues(prev => ({ ...prev, [key]: formatted }));
      handleInputChange(key as keyof PPh21State, cleanVal ? parseInt(cleanVal) : 0);
   };

   if (!result) return null;

   // Logic for Take Home Pay Display
   const monthlyBase = formState.grossSalary + formState.allowance;
   const bpjsDeduction = result.pensionDeduction + (Math.min(formState.grossSalary, 12000000) * 0.01);

   const takeHomePayMonthly = formState.method === PPh21Method.GROSS
      ? monthlyBase - result.monthlyTax - bpjsDeduction - formState.zakat
      : monthlyBase - bpjsDeduction - formState.zakat;

   // Consistent Styles
   const LABEL_STYLE = "mb-2 block text-sm font-semibold text-slate-700";
   const INPUT_CONTAINER_STYLE = "relative group";
   const INPUT_FIELD_STYLE = "h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10";
   const INPUT_ICON_STYLE = "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm no-print transition-colors group-focus-within:text-blue-600";

   const SELECTOR_CONTAINER_STYLE = "flex min-h-12 rounded-2xl border border-slate-200 bg-slate-50/80 p-1";
   const SELECTOR_BTN_STYLE = (isActive: boolean) => `flex min-h-10 flex-1 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isActive ? 'bg-white text-blue-800 shadow-[0_3px_10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]' : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'}`;

   return (
      <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
         <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
            <div className="grid items-start lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
            <section
               aria-labelledby="pph21-input-heading"
               className="p-5 sm:p-7"
            >
               <header className="mb-7 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                     <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Perhitungan pajak karyawan</p>
                     <h2 id="pph21-input-heading" className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                        Masukkan penghasilan
                     </h2>
                     <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                        Isi gaji bulanan dan penghasilan tambahan untuk melihat estimasi PPh 21.
                     </p>
                     <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-50/80 px-3 py-1.5 text-xs font-medium text-blue-800">
                        <Info size={14} className="shrink-0" />
                        TER Januari–November · hitung ulang tahunan di Desember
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
                  <section aria-labelledby="pph21-income-heading">
                     <div className="mb-4">
                        <h3 id="pph21-income-heading" className="text-sm font-bold text-slate-900">Penghasilan</h3>
                        <p className="mt-1 text-xs text-slate-500">Masukkan nominal sebelum pajak.</p>
                     </div>

                     <div className="grid gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                           <label htmlFor={`${inputId}-gross-salary`} className={LABEL_STYLE}>Gaji pokok <span className="font-normal text-slate-500">/ bulan</span></label>
                           <div className={INPUT_CONTAINER_STYLE}>
                              <span aria-hidden="true" className={INPUT_ICON_STYLE}>Rp</span>
                              <input
                                 id={`${inputId}-gross-salary`}
                                 type="text"
                                 inputMode="numeric"
                                 value={displayValues.grossSalary}
                                 onChange={(e) => handleNumberChange('grossSalary', e.target.value)}
                                 className={INPUT_FIELD_STYLE}
                                 placeholder="0"
                              />
                           </div>
                        </div>

                        <div>
                           <label htmlFor={`${inputId}-allowance`} className={LABEL_STYLE}>Tunjangan <span className="font-normal text-slate-500">/ bulan</span></label>
                           <div className={INPUT_CONTAINER_STYLE}>
                              <span aria-hidden="true" className={INPUT_ICON_STYLE}>Rp</span>
                              <input
                                 id={`${inputId}-allowance`}
                                 type="text"
                                 inputMode="numeric"
                                 value={displayValues.allowance}
                                 onChange={(e) => handleNumberChange('allowance', e.target.value)}
                                 className={INPUT_FIELD_STYLE}
                                 placeholder="0"
                              />
                           </div>
                        </div>

                        <div>
                           <label htmlFor={`${inputId}-thr-bonus`} className={LABEL_STYLE}>THR / bonus <span className="font-normal text-slate-500">/ tahun</span></label>
                           <div className={INPUT_CONTAINER_STYLE}>
                              <span aria-hidden="true" className={INPUT_ICON_STYLE}>Rp</span>
                              <input
                                 id={`${inputId}-thr-bonus`}
                                 type="text"
                                 inputMode="numeric"
                                 value={displayValues.thrBonus}
                                 onChange={(e) => handleNumberChange('thrBonus', e.target.value)}
                                 className={INPUT_FIELD_STYLE}
                                 placeholder="0"
                              />
                           </div>
                        </div>
                     </div>

                  </section>

                  <fieldset className="space-y-2 border-0 p-0">
                     <legend className={LABEL_STYLE}>Metode pembayaran pajak</legend>
                     <div role="group" aria-label="Metode pembayaran pajak" className="flex rounded-2xl border border-slate-200 bg-slate-50/80 p-1">
                        <button
                           type="button"
                           aria-pressed={formState.method === PPh21Method.GROSS}
                           onClick={() => handleInputChange('method', PPh21Method.GROSS)}
                           className={SELECTOR_BTN_STYLE(formState.method === PPh21Method.GROSS)}
                        >
                           Gross <span className="hidden sm:inline">· potong gaji</span>
                        </button>
                        <button
                           type="button"
                           aria-pressed={formState.method === PPh21Method.GROSS_UP}
                           onClick={() => handleInputChange('method', PPh21Method.GROSS_UP)}
                           className={SELECTOR_BTN_STYLE(formState.method === PPh21Method.GROSS_UP)}
                        >
                           Gross Up <span className="hidden sm:inline">· tunjangan</span>
                        </button>
                     </div>
                     <p className="text-xs leading-5 text-slate-500">
                        {formState.method === PPh21Method.GROSS
                           ? 'PPh 21 dipotong dari gaji karyawan.'
                           : 'PPh 21 ditanggung perusahaan melalui tunjangan pajak.'}
                     </p>
                  </fieldset>

               </div>
            </section>

            <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-span-2 lg:border-l lg:border-t-0">
                  <section aria-labelledby="pph21-result-heading">
                     <div className="flex items-start justify-between gap-3">
                        <div>
                           <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Hasil estimasi</p>
                           <h3 id="pph21-result-heading" className="mt-1 text-lg font-bold tracking-tight text-slate-900">Gaji bersih per bulan</h3>
                        </div>
                        <button
                           type="button"
                           onClick={handleCopyResult}
                           aria-label={isCopied ? 'Hasil berhasil disalin' : 'Salin hasil perhitungan'}
                           title={isCopied ? 'Tersalin' : 'Salin hasil'}
                           className="no-print inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/90 bg-white/75 text-slate-600 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-105 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-95"
                        >
                           {isCopied ? <CheckIcon size={17} className="text-emerald-600" /> : <Copy size={17} />}
                        </button>
                     </div>

                     <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(takeHomePayMonthly)}</span>
                        <span className="text-sm font-medium text-slate-500">/ bulan</span>
                     </p>
                     <p className="mt-1 text-xs text-slate-500">Estimasi setelah potongan yang berlaku.</p>

                     <div className="mt-5 border-t border-slate-200/80 pt-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian gaji bersih</h4>
                        <div className="space-y-3 text-sm">
                           <div className="flex items-start justify-between gap-3">
                              <span className="text-slate-600">Gaji pokok + tunjangan</span>
                              <span className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(monthlyBase)}</span>
                           </div>
                           {formState.method === PPh21Method.GROSS && (
                              <div className="flex items-start justify-between gap-3">
                                 <span className="text-slate-600">PPh 21 (TER)</span>
                                 <span className="text-right font-medium tabular-nums text-slate-700">− {formatCurrency(result.monthlyTax)}</span>
                              </div>
                           )}
                           <div className="flex items-start justify-between gap-3">
                              <span className="text-slate-600">BPJS & iuran pensiun</span>
                              <span className="text-right font-medium tabular-nums text-slate-700">− {formatCurrency(bpjsDeduction)}</span>
                           </div>
                           <div className="flex items-start justify-between gap-3">
                              <span className="text-slate-600">Zakat / sumbangan</span>
                              <span className="text-right font-medium tabular-nums text-slate-700">− {formatCurrency(formState.zakat)}</span>
                           </div>
                           <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
                              <span className="font-semibold text-slate-800">Gaji bersih</span>
                              <span className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(takeHomePayMonthly)}</span>
                           </div>
                        </div>
                        {formState.method === PPh21Method.GROSS_UP && (
                           <p className="mt-3 rounded-xl bg-blue-50/80 px-3 py-2 text-xs leading-5 text-blue-900">
                              PPh 21 ditanggung melalui tunjangan pajak dan tidak dipotong dari gaji bersih.
                           </p>
                        )}
                     </div>

                     <div className="mt-4 rounded-2xl bg-white/80 px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                           <div>
                              <p className="text-xs font-semibold text-slate-700">PPh 21 bulan ini</p>
                              <p className="mt-1 text-xs text-slate-500">TER {result.terCategory} · {(result.terRate! * 100).toFixed(2)}%</p>
                           </div>
                           <p className="text-right text-base font-bold tabular-nums text-slate-900">{formatCurrency(result.monthlyTax)}</p>
                        </div>
                        {formState.method === PPh21Method.GROSS_UP && (
                           <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3 text-xs">
                              <span className="text-slate-600">Tunjangan pajak (Gross Up)</span>
                              <span className="font-semibold tabular-nums text-slate-800">{formatCurrency(result.taxAllowance)}</span>
                           </div>
                        )}
                     </div>

                     <div className="mt-4 rounded-2xl bg-white/80 p-4">
                        <div>
                           <p className="text-xs font-medium text-slate-500">Total pajak setahun · Pasal 17</p>
                           <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{formatCurrency(result.annualTax)}</p>
                        </div>
                        <div className="mt-3 grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 pt-3">
                           <div className="pr-3">
                              <p className="text-xs leading-5 text-slate-500">Sudah dipotong Jan–Nov</p>
                              <p className="mt-1 text-sm font-semibold tabular-nums text-slate-800">{formatCurrency(result.taxJanToNov)}</p>
                           </div>
                           <div className="pl-3">
                              <p className="text-xs leading-5 text-slate-500">Pajak Desember (sisa)</p>
                              <p className="mt-1 text-sm font-bold tabular-nums text-blue-800">{formatCurrency(result.taxDecember)}</p>
                           </div>
                        </div>
                     </div>
                     <p className="mt-3 text-xs leading-5 text-slate-500">
                        Desember dihitung ulang berdasarkan pajak setahun, dikurangi setoran Januari–November.
                     </p>

                     <div className="no-print mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <button
                           type="button"
                           data-report-trigger
                           onClick={() => setIsModalOpen(true)}
                           className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/90 bg-white/70 px-2 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98]"
                        >
                           <Printer size={15} />
                           Pratinjau
                        </button>
                        <button
                           type="button"
                           onClick={() => setIsPayslipModalOpen(true)}
                           className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/90 bg-white/70 px-2 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98]"
                        >
                           <Banknote size={15} />
                           Slip gaji
                        </button>
                        <button
                           type="button"
                           onClick={handleSave}
                           disabled={isSaved}
                           className={`col-span-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98] sm:col-span-1 ${
                              isSaved ? 'bg-emerald-600 text-white' : 'bg-blue-700 text-white shadow-[0_8px_20px_rgba(37,99,235,0.2)] hover:bg-blue-800'
                           }`}
                        >
                           {isSaved ? <CheckIcon size={15} /> : <Save size={15} />}
                           {isSaved ? 'Tersimpan' : 'Simpan'}
                        </button>
                     </div>
                  </section>
            </aside>

            <section aria-label="Pengaturan tambahan" className="border-t border-slate-200/80 px-5 sm:px-7 lg:col-start-1 lg:row-start-2">
               <div className="divide-y divide-slate-200/80">
                  <details className="group">
                     <summary className="flex cursor-pointer list-none flex-col gap-2 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:flex-row sm:items-center sm:justify-between">
                        <span className="min-w-0">
                           <span className="block text-sm font-semibold text-slate-800">Profil pajak</span>
                           <span className="mt-1 block text-xs text-slate-500">Atur status perkawinan, tanggungan, dan NPWP</span>
                        </span>
                        <span className="flex w-full items-center justify-between gap-2 text-xs font-semibold text-slate-600 sm:w-auto">
                           {formState.maritalStatus}/{formState.children} · {formState.hasNPWP ? 'Ada NPWP' : 'Tanpa NPWP'}
                           <ChevronDown size={16} className="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-open:rotate-180" />
                        </span>
                     </summary>

                     <div className="grid gap-5 pb-5 sm:grid-cols-2">
                        <fieldset className="space-y-2 border-0 p-0">
                           <legend className={LABEL_STYLE}>Status perkawinan</legend>
                           <div role="group" aria-label="Status perkawinan" className={SELECTOR_CONTAINER_STYLE}>
                              <button type="button" aria-pressed={formState.maritalStatus === MaritalStatus.TK} onClick={() => handleInputChange('maritalStatus', MaritalStatus.TK)} className={SELECTOR_BTN_STYLE(formState.maritalStatus === MaritalStatus.TK)}>TK</button>
                              <button type="button" aria-pressed={formState.maritalStatus === MaritalStatus.K} onClick={() => handleInputChange('maritalStatus', MaritalStatus.K)} className={SELECTOR_BTN_STYLE(formState.maritalStatus === MaritalStatus.K)}>K</button>
                              <button type="button" aria-pressed={formState.maritalStatus === MaritalStatus.HB} onClick={() => handleInputChange('maritalStatus', MaritalStatus.HB)} className={SELECTOR_BTN_STYLE(formState.maritalStatus === MaritalStatus.HB)}>HB</button>
                           </div>
                        </fieldset>

                        <fieldset className="space-y-2 border-0 p-0">
                           <legend className={LABEL_STYLE}>Jumlah tanggungan</legend>
                           <div role="group" aria-label="Jumlah tanggungan" className={SELECTOR_CONTAINER_STYLE}>
                              {[0, 1, 2, 3].map((num) => (
                                 <button key={num} type="button" aria-label={`${num} tanggungan`} aria-pressed={formState.children === num} onClick={() => handleInputChange('children', num)} className={SELECTOR_BTN_STYLE(formState.children === num)}>{num}</button>
                              ))}
                           </div>
                        </fieldset>

                        <div className="sm:col-span-2">
                           <button
                              type="button"
                              role="switch"
                              aria-checked={formState.hasNPWP}
                              onClick={() => handleInputChange('hasNPWP', !formState.hasNPWP)}
                              className="flex min-h-12 w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                           >
                              <span>
                                 <span className="block text-sm font-semibold text-slate-800">Memiliki NPWP</span>
                                 <span className="mt-1 block text-xs text-slate-500">{formState.hasNPWP ? 'Tarif normal.' : 'Tarif pajak bertambah 20%.'}</span>
                              </span>
                              <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${formState.hasNPWP ? 'bg-blue-600' : 'bg-slate-300'}`}>
                                 <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${formState.hasNPWP ? 'translate-x-6' : 'translate-x-1'}`} />
                              </span>
                           </button>
                        </div>
                     </div>
                  </details>

                  <details className="group">
                     <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500">
                        <span>
                           <span className="block text-sm font-semibold text-slate-800">Pengurang opsional</span>
                           <span className="mt-1 block text-xs text-slate-500">Iuran pensiun dan zakat / sumbangan wajib</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-600">
                           {formState.manualPensionFee > 0 ? 'Iuran diisi' : 'Otomatis'}
                           <ChevronDown size={16} className="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-open:rotate-180" />
                        </span>
                     </summary>

                     <div className="grid gap-5 pb-5 sm:grid-cols-2">
                        <div>
                           <label htmlFor={`${inputId}-pension`} className={LABEL_STYLE}>Iuran pensiun <span className="font-normal text-slate-500">/ bulan</span></label>
                           <div className={INPUT_CONTAINER_STYLE}>
                              <span aria-hidden="true" className={INPUT_ICON_STYLE}><Wallet size={14} /></span>
                              <input id={`${inputId}-pension`} type="text" inputMode="numeric" value={displayValues.manualPensionFee} onChange={(e) => handleNumberChange('manualPensionFee', e.target.value)} className={INPUT_FIELD_STYLE} placeholder="Otomatis (BPJS 3%)" />
                           </div>
                           <p className="mt-2 text-xs leading-5 text-slate-500">Kosongkan untuk menggunakan estimasi otomatis.</p>
                        </div>

                        <div>
                           <label htmlFor={`${inputId}-zakat`} className={LABEL_STYLE}>Zakat / sumbangan <span className="font-normal text-slate-500">/ bulan</span></label>
                           <div className={INPUT_CONTAINER_STYLE}>
                              <span aria-hidden="true" className={INPUT_ICON_STYLE}><Heart size={14} /></span>
                              <input id={`${inputId}-zakat`} type="text" inputMode="numeric" value={displayValues.zakat} onChange={(e) => handleNumberChange('zakat', e.target.value)} className={INPUT_FIELD_STYLE} placeholder="0" />
                           </div>
                           <p className="mt-2 text-xs leading-5 text-slate-500">Pengurang pajak tahunan pada perhitungan Desember.</p>
                        </div>
                     </div>
                  </details>
               </div>
            </section>
            </div>
         </div>

         <CalculationDetails>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                     <h5 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <Info size={16} className="text-blue-600" />
                        Skema Pemotongan
                     </h5>
                     <ul className="leading-relaxed mb-3 list-disc list-inside space-y-1">
                        <li><strong>Januari - November:</strong> Menggunakan Tarif Efektif Rata-Rata (TER) Bulanan. Cukup dikalikan Penghasilan Bruto sebulan.</li>
                        <li><strong>Desember:</strong> Menggunakan Tarif Pasal 17 Setahun (Dihitung ulang). Pajak Desember = Pajak Setahun dikurangi yang sudah dibayar Jan-Nov.</li>
                     </ul>
                  </div>

                  {/* Step 1: Bruto */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">1. Penghasilan Bruto Sebulan</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Gaji Pokok</span>
                           <span className="font-bold text-slate-700">{formatCurrency(formState.grossSalary)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Tunjangan</span>
                           <span className="font-bold text-slate-700">{formatCurrency(formState.allowance)}</span>
                        </div>

                        {result.insuranceAmount > 0 && (
                           <div className="flex justify-between items-center">
                              <span>Premi JKK/JKM (Perusahaan)</span>
                              <span className="font-bold text-slate-700">{formatCurrency(result.insuranceAmount)}</span>
                           </div>
                        )}

                        {formState.method === PPh21Method.GROSS_UP && (
                           <div className="flex justify-between items-center border-b border-slate-200/60 pb-2 mb-1 text-emerald-600">
                              <span>+ Tunjangan PPh (Gross Up)</span>
                              <span className="font-bold">{formatCurrency(result.taxAllowance)}</span>
                           </div>
                        )}

                        <div className="flex justify-between font-bold text-slate-900 text-base pt-1">
                           <span>Bruto Pajak (Basis TER)</span>
                           <span>{formatCurrency(result.grossForTax)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 2: Tarif TER */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">2. Penentuan Tarif (Kategori {result.terCategory})</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Status PTKP</span>
                           <span className="font-bold text-slate-700">{formState.maritalStatus}/{formState.children}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Masuk Kategori</span>
                           <span className="font-bold text-blue-600">TER {result.terCategory}</span>
                        </div>
                        <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200/60 pt-3 mt-1">
                           <span>Tarif Efektif (Jan-Nov)</span>
                           <span>{(result.terRate! * 100).toFixed(2)}%</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 3: Monthly Tax */}
                  <div className="relative pl-6 border-l-2 border-slate-200 pt-2">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">3. Pajak Bulan Ini (Bruto x TER)</h5>
                     <div className="bg-blue-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-blue-100">
                        <div className="flex justify-between items-center border-t border-blue-200 pt-3 mt-1">
                           <span className="text-blue-800 font-bold">PPh 21 Bulan Ini</span>
                           <span className="font-black text-blue-700 text-lg">{formatCurrency(result.monthlyTax)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 4: Annual Calculation */}
                  <div className="relative pl-6 border-l-2 border-slate-200 pt-2">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <CalendarDays size={12} />
                        4. Simulasi Akhir Tahun (Desember) - Pasal 17
                     </h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <p className="text-[10px] text-slate-500 italic mb-2">
                           Di bulan Desember, pajak dihitung ulang setahun penuh dikurangi yang sudah disetor Jan-Nov.
                        </p>

                        <div className="flex justify-between items-center border-b border-slate-200/60 pb-2 mb-1">
                           <span>Penghasilan Bruto Setahun</span>
                           <span className="font-bold text-slate-800">{formatCurrency(result.annualGross)}</span>
                        </div>

                        {/* Deductions Detail */}
                        <div className="pl-2 text-xs space-y-1 mb-2">
                           <div className="flex justify-between text-red-500">
                              <span>- Biaya Jabatan (5% Max 6jt)</span>
                              <span>{formatCurrency(result.biayaJabatan)}</span>
                           </div>
                           <div className="flex justify-between text-red-500">
                              <span>- Iuran Pensiun Setahun</span>
                              <span>{formatCurrency(result.pensionDeduction * 12)}</span>
                           </div>
                           {formState.zakat > 0 && (
                              <div className="flex justify-between text-red-500">
                                 <span>- Zakat/Sumbangan Setahun</span>
                                 <span>{formatCurrency(formState.zakat * 12)}</span>
                              </div>
                           )}
                        </div>

                        <div className="flex justify-between items-center">
                           <span>Penghasilan Neto</span>
                           <span className="font-bold text-slate-800">{formatCurrency(result.netIncome)}</span>
                        </div>
                        <div className="flex justify-between items-center text-emerald-600">
                           <span>PTKP ({formState.maritalStatus}/{formState.children})</span>
                           <span>- {formatCurrency(result.ptkp)}</span>
                        </div>
                        <div className="flex justify-between items-center font-bold text-slate-900">
                           <span>PKP (Penghasilan Kena Pajak)</span>
                           <span>{formatCurrency(result.pkp)}</span>
                        </div>

                        <div className="h-px bg-slate-200 my-2"></div>

                        <div className="flex justify-between items-center">
                           <span>Total Pajak Setahun (Pasal 17)</span>
                           <span className="font-bold text-slate-800">{formatCurrency(result.annualTax)}</span>
                        </div>
                        <div className="flex justify-between items-center text-emerald-600">
                           <span>Sudah Bayar (Jan-Nov)</span>
                           <span>- {formatCurrency(result.taxJanToNov)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-blue-200 pt-3 mt-1">
                           <span className="text-blue-800 font-bold">Pajak Desember (Sisa)</span>
                           <span className="font-black text-blue-700 text-lg">{formatCurrency(result.taxDecember)}</span>
                        </div>
                     </div>
                  </div>

         </CalculationDetails>

         <TaxResultModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            result={result}
            formState={formState}
         />
         <PayslipModal
            isOpen={isPayslipModalOpen}
            onClose={() => setIsPayslipModalOpen(false)}
            result={result}
            formState={formState}
         />
      </div >
   );
};

export default CalculatorPPH21;
