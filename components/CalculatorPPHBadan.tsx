
import React, { useState, useEffect } from 'react';
import { PPH_BADAN_RATES, PPH_BADAN_THRESHOLDS } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Factory, RefreshCw, Info, Save, Printer, Copy, Check as CheckIcon, PieChart } from './Icons';
import PPhBadanResultModal from './PPhBadanResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
   onContextUpdate: (ctx: string) => void;
}

const CalculatorPPHBadan: React.FC<Props> = ({ onContextUpdate }) => {
   const [omzet, setOmzet] = useState(0);
   const [displayOmzet, setDisplayOmzet] = useState('');

   const [hpp, setHpp] = useState(0);
   const [displayHpp, setDisplayHpp] = useState('');

   const [expenses, setExpenses] = useState(0);
   const [displayExpenses, setDisplayExpenses] = useState('');

   const [fiscalCorrection, setFiscalCorrection] = useState(0);
   const [displayFiscalCorrection, setDisplayFiscalCorrection] = useState('');

   const [useUMKM, setUseUMKM] = useState(true);

   const [isSaved, setIsSaved] = useState(false);
   const [isCopied, setIsCopied] = useState(false);
   const [isModalOpen, setIsModalOpen] = useState(false);

   // Logic
   const isSmallBusiness = omzet <= PPH_BADAN_THRESHOLDS.UMKM_LIMIT;
   const isMediumBusiness = omzet > PPH_BADAN_THRESHOLDS.UMKM_LIMIT && omzet <= PPH_BADAN_THRESHOLDS.FACILITY_LIMIT;

   // Auto-switch to Normal if > 4.8M
   useEffect(() => {
      if (!isSmallBusiness && useUMKM) {
         setUseUMKM(false);
      }
   }, [isSmallBusiness, useUMKM]);

   // 1. Commercial Profit
   const commercialProfit = omzet - hpp - expenses;

   // 2. Fiscal Profit (PKP)
   const pkp = commercialProfit + fiscalCorrection;
   const pkpFinal = Math.max(0, Math.floor(pkp / 1000) * 1000);

   // 3. Tax Calculation
   let taxAmount = 0;
   let taxMethod = '';
   let facilityAmount = 0;
   let nonFacilityAmount = 0;

   if (useUMKM && isSmallBusiness) {
      // Final 0.5% of Gross
      taxAmount = omzet * PPH_BADAN_RATES.UMKM;
      taxMethod = 'PPh Final UMKM (0,5% dari omzet)';
   } else {
      // Normal Rate (Pasal 17)
      if (isSmallBusiness) {
         // Entire PKP gets 50% discount (Effective 11%)
         taxAmount = pkpFinal * (PPH_BADAN_RATES.NORMAL * PPH_BADAN_RATES.FACILITY_DISCOUNT);
         taxMethod = 'Tarif Umum (Fasilitas 31E Penuh)';
      } else if (isMediumBusiness) {
         // Pro-rata Facility
         // Portion getting facility = (4.8M / Omzet) * PKP
         const facilityPortion = (PPH_BADAN_THRESHOLDS.UMKM_LIMIT / omzet) * pkpFinal;
         const nonFacilityPortion = pkpFinal - facilityPortion;

         facilityAmount = facilityPortion * (PPH_BADAN_RATES.NORMAL * PPH_BADAN_RATES.FACILITY_DISCOUNT); // 11%
         nonFacilityAmount = nonFacilityPortion * PPH_BADAN_RATES.NORMAL; // 22%

         taxAmount = facilityAmount + nonFacilityAmount;
         taxMethod = 'Tarif Umum (Fasilitas 31E Sebagian)';
      } else {
         // Large Business (>50M) -> Flat 22%
         taxAmount = pkpFinal * PPH_BADAN_RATES.NORMAL;
         taxMethod = 'Tarif Umum (Flat 22%)';
      }
   }

   // Effective Rate
   const effectiveRate = omzet > 0 ? (taxAmount / omzet) * 100 : 0;

   useEffect(() => {
      onContextUpdate(`
      Kalkulator: PPh Badan (Perusahaan)
      Metode: ${taxMethod}
      Omzet Bruto: ${formatCurrency(omzet)}
      HPP: ${formatCurrency(hpp)}
      Biaya Operasional: ${formatCurrency(expenses)}
      Laba Komersial: ${formatCurrency(commercialProfit)}
      Koreksi Fiskal: ${formatCurrency(fiscalCorrection)}
      Laba Kena Pajak (PKP): ${formatCurrency(pkpFinal)}
      
      Pajak Terutang: ${formatCurrency(taxAmount)}
      Tarif Efektif (dari Omzet): ${effectiveRate.toFixed(2)}%
    `);
   }, [omzet, hpp, expenses, fiscalCorrection, pkpFinal, taxAmount, taxMethod, effectiveRate, onContextUpdate]);

   useEffect(() => { if (isSaved) setIsSaved(false); }, [omzet, hpp, expenses, fiscalCorrection, useUMKM]);

   const handleReset = () => {
      setOmzet(0); setDisplayOmzet('');
      setHpp(0); setDisplayHpp('');
      setExpenses(0); setDisplayExpenses('');
      setFiscalCorrection(0); setDisplayFiscalCorrection('');
      setUseUMKM(true);
      setIsSaved(false);
   };

   const handleNumberChange = (
      setter: (v: number) => void,
      displaySetter: (v: string) => void,
      val: string,
      allowNegative = false
   ) => {
      const cleanVal = val.replace(/[^0-9-]/g, '');
      const digits = cleanVal.replace(/-/g, '');
      const numVal = (cleanVal.startsWith('-') && allowNegative ? -1 : 1) * (digits ? parseInt(digits, 10) : 0);
      setter(numVal);
      displaySetter(digits ? new Intl.NumberFormat('id-ID').format(numVal) : cleanVal === '-' && allowNegative ? '-' : '');
   };

   const handleSave = () => {
      const usesFinalUMKM = useUMKM && isSmallBusiness;
      const details = `
Metode: ${taxMethod}
Omzet: ${formatCurrency(omzet)}
${usesFinalUMKM ? '' : `HPP: ${formatCurrency(hpp)}
Biaya Operasional: ${formatCurrency(expenses)}
Laba Komersial: ${formatCurrency(commercialProfit)}
Koreksi Fiskal: ${formatCurrency(fiscalCorrection)}
PKP: ${formatCurrency(pkpFinal)}`}
--------------------------------
Pajak Terutang: ${formatCurrency(taxAmount)}
    `.trim();

      saveHistoryItem({
         type: TaxType.PPH_BADAN,
         title: 'PPh Badan',
         summary: `Omzet ${formatCurrency(omzet)}`,
         resultAmount: taxAmount,
         details: details
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
   };

   const handleCopyResult = () => {
      const usesFinalUMKM = useUMKM && isSmallBusiness;
      const text = `
Estimasi PPh Badan
------------------
Omzet: ${formatCurrency(omzet)}
Metode: ${taxMethod}
${usesFinalUMKM ? '' : `HPP: ${formatCurrency(hpp)}
Biaya Operasional: ${formatCurrency(expenses)}
Laba Komersial: ${formatCurrency(commercialProfit)}
Koreksi Fiskal: ${formatCurrency(fiscalCorrection)}
PKP: ${formatCurrency(pkpFinal)}`}

Pajak Terutang: ${formatCurrency(taxAmount)}
    `.trim();

      navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
   };

   // Styles
   const LABEL_STYLE = "mb-2 block text-sm font-semibold text-slate-700";
   const INPUT_CONTAINER_STYLE = "relative group";
   const INPUT_FIELD_STYLE = "h-14 w-full rounded-2xl bg-slate-50 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 outline-none ring-1 ring-slate-200 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10";
   const INPUT_ICON_STYLE = "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm no-print transition-colors group-focus-within:text-blue-600";

   return (
      <>
         <div className="mx-auto max-w-6xl space-y-6 text-slate-900">

            <div className="overflow-hidden rounded-[2rem] bg-slate-100/80 p-1.5 ring-1 ring-slate-900/5">
               <div className="flex flex-col overflow-hidden rounded-[calc(2rem-0.375rem)] bg-white md:grid md:grid-cols-[1.12fr_0.88fr]">

               {/* Inputs */}
               <div className="relative p-5 sm:p-8 lg:p-10">
                  <div className="mb-8 flex items-start justify-between gap-4">
                     <div className="max-w-xl">
                        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">
                           <Factory size={13} /> Pajak perusahaan
                        </p>
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Data usaha dan skema pajak</h2>
                        <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-slate-500">
                           Masukkan omzet tahunan. Pilih skema yang berlaku, lalu lengkapi laba-rugi dan koreksi fiskal untuk tarif umum.
                        </p>
                     </div>
                     <button
                        type="button"
                        onClick={handleReset}
                        title="Reset input"
                        aria-label="Reset semua input"
                        className="no-print inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500 ring-1 ring-slate-200 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-rotate-12 hover:bg-blue-50 hover:text-blue-700 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                     >
                        <RefreshCw size={17} />
                     </button>
                  </div>

                  <div className="space-y-7">

                     {/* Omzet */}
                     <div className="rounded-[1.5rem] bg-slate-50/80 p-4 ring-1 ring-slate-900/5 sm:p-5">
                        <label htmlFor="pph-badan-omzet" className={LABEL_STYLE}>Peredaran bruto setahun</label>
                        <div className={INPUT_CONTAINER_STYLE}>
                           <span className={INPUT_ICON_STYLE}><Factory size={18} /></span>
                           <input
                              id="pph-badan-omzet"
                              type="text"
                              inputMode="numeric"
                              aria-describedby="pph-badan-omzet-help"
                              value={displayOmzet}
                              onChange={(e) => handleNumberChange(setOmzet, setDisplayOmzet, e.target.value)}
                              className={INPUT_FIELD_STYLE}
                              placeholder="0"
                           />
                        </div>
                        <p id="pph-badan-omzet-help" className="mt-2 text-xs leading-relaxed text-slate-500">
                           Nilai ini menentukan ketersediaan skema UMKM dan fasilitas Pasal 31E.
                        </p>
                     </div>

                     {/* UMKM Toggle (Only visible if eligible) */}
                     {isSmallBusiness ? (
                        <div className="animate-fade-up">
                           <label className={LABEL_STYLE}>Metode Perhitungan</label>
                           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <button
                                 type="button"
                                 aria-pressed={useUMKM}
                                 onClick={() => setUseUMKM(true)}
                                 className={`group rounded-[1.35rem] p-4 text-left ring-1 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99] ${useUMKM ? 'bg-blue-50 ring-blue-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]' : 'bg-white ring-slate-200 hover:-translate-y-0.5 hover:bg-slate-50'}`}
                              >
                                 <span className="flex items-center justify-between gap-2">
                                    <span className={`text-sm font-semibold ${useUMKM ? 'text-blue-900' : 'text-slate-700'}`}>PPh Final UMKM</span>
                                    <span className={`text-xs font-semibold tabular-nums ${useUMKM ? 'text-blue-700' : 'text-slate-500'}`}>0,5% × omzet</span>
                                 </span>
                                 <span className="mt-2 block text-xs leading-relaxed text-slate-500">Pajak dihitung dari peredaran bruto; tidak memakai laba fiskal.</span>
                              </button>
                              <button
                                 type="button"
                                 aria-pressed={!useUMKM}
                                 onClick={() => setUseUMKM(false)}
                                 className={`group rounded-[1.35rem] p-4 text-left ring-1 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99] ${!useUMKM ? 'bg-blue-50 ring-blue-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]' : 'bg-white ring-slate-200 hover:-translate-y-0.5 hover:bg-slate-50'}`}
                              >
                                 <span className="flex items-center justify-between gap-2">
                                    <span className={`text-sm font-semibold ${!useUMKM ? 'text-blue-900' : 'text-slate-700'}`}>Tarif umum</span>
                                    <span className={`text-xs font-semibold tabular-nums ${!useUMKM ? 'text-blue-700' : 'text-slate-500'}`}>22% × PKP*</span>
                                 </span>
                                 <span className="mt-2 block text-xs leading-relaxed text-slate-500">Hitung laba komersial dan koreksi fiskal; fasilitas 31E diterapkan sesuai omzet.</span>
                              </button>
                           </div>
                           <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                              <Info size={14} className="mt-0.5 shrink-0 text-blue-600" />
                              Pastikan badan usaha masih memenuhi jangka waktu penggunaan PPh Final UMKM. Kalkulator ini tidak memeriksa kelayakan berdasarkan bentuk usaha atau tahun pajak.
                           </p>
                        </div>
                     ) : (
                        <div className="flex items-start gap-3 rounded-[1.35rem] bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-900/10">
                           <Info size={17} className="mt-0.5 shrink-0 text-amber-700" />
                           <p className="text-xs leading-relaxed">
                              Omzet lebih dari Rp4,8 miliar. Simulasi menggunakan tarif umum; fasilitas Pasal 31E dapat berlaku sampai omzet Rp50 miliar.
                           </p>
                        </div>
                     )}

                     {/* Detailed Costs (Only needed for Normal Rate) */}
                     {(!useUMKM || !isSmallBusiness) && (
                        <div className="animate-slide-up-reveal space-y-5 border-t border-slate-100 pt-6">
                           <div>
                              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Laporan laba-rugi</p>
                              <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900">
                                 <PieChart size={17} className="text-blue-600" /> Dasar laba fiskal
                              </h3>
                           </div>

                           <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                 <label htmlFor="pph-badan-hpp" className={LABEL_STYLE}>HPP</label>
                                 <div className={INPUT_CONTAINER_STYLE}>
                                    <span className={INPUT_ICON_STYLE}>Rp</span>
                                    <input
                                       id="pph-badan-hpp"
                                       type="text"
                                       inputMode="numeric"
                                       value={displayHpp}
                                       onChange={(e) => handleNumberChange(setHpp, setDisplayHpp, e.target.value)}
                                       className={INPUT_FIELD_STYLE}
                                       placeholder="0"
                                    />
                                 </div>
                                 <p className="mt-1.5 text-xs text-slate-500">Harga pokok penjualan setahun.</p>
                              </div>
                              <div>
                                 <label htmlFor="pph-badan-expenses" className={LABEL_STYLE}>Biaya operasional</label>
                                 <div className={INPUT_CONTAINER_STYLE}>
                                    <span className={INPUT_ICON_STYLE}>Rp</span>
                                    <input
                                       id="pph-badan-expenses"
                                       type="text"
                                       inputMode="numeric"
                                       value={displayExpenses}
                                       onChange={(e) => handleNumberChange(setExpenses, setDisplayExpenses, e.target.value)}
                                       className={INPUT_FIELD_STYLE}
                                       placeholder="0"
                                    />
                                 </div>
                                 <p className="mt-1.5 text-xs text-slate-500">Biaya komersial sebelum koreksi fiskal.</p>
                              </div>
                           </div>

                           <div>
                              <label htmlFor="pph-badan-correction" className={LABEL_STYLE}>Koreksi fiskal bersih</label>
                              <div className={INPUT_CONTAINER_STYLE}>
                                 <span className={INPUT_ICON_STYLE}>+/-</span>
                                 <input
                                    id="pph-badan-correction"
                                    type="text"
                                    inputMode="text"
                                    value={displayFiscalCorrection}
                                    onChange={(e) => handleNumberChange(setFiscalCorrection, setDisplayFiscalCorrection, e.target.value, true)}
                                    className={INPUT_FIELD_STYLE}
                                    placeholder="Contoh: 10.000.000 atau -5.000.000"
                                 />
                              </div>
                              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                                 Positif menambah laba fiskal (mis. biaya non-deductible); negatif menguranginya jika memenuhi ketentuan.
                              </p>
                           </div>
                        </div>
                     )}

                  </div>
               </div>

               {/* Result summary */}
               <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-50 via-slate-50 to-white p-5 sm:p-8 lg:p-10">

                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(191,219,254,0.38),transparent_58%)]"></div>

                  <div className="relative space-y-6">
                     <div className="rounded-[1.5rem] bg-white/80 p-5 ring-1 ring-blue-900/5 shadow-[0_24px_70px_-52px_rgba(37,99,235,0.28)] sm:p-6">
                        <div className="mb-4 flex items-center justify-between gap-3">
                           <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Estimasi setahun</p>
                              <p className="mt-1 text-xs text-slate-500">PPh Badan terutang</p>
                           </div>
                           <button
                              type="button"
                              onClick={handleCopyResult}
                              aria-label="Salin ringkasan hasil"
                              className="no-print inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-500 ring-1 ring-slate-200 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:bg-blue-50 hover:text-blue-700 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                              title="Salin hasil"
                           >
                              {isCopied ? <CheckIcon size={16} className="text-emerald-600" /> : <Copy size={16} />}
                           </button>
                        </div>
                        <div className="text-3xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-4xl">
                              {formatCurrency(taxAmount)}
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-slate-500">
                           Hasil simulasi berdasarkan data yang dimasukkan, bukan penetapan pajak final.
                        </p>
                     </div>

                     <div className="rounded-[1.5rem] bg-white/75 p-5 ring-1 ring-slate-900/5 sm:p-6">
                        <div className="mb-4 flex items-center justify-between gap-3">
                           <p className="text-sm font-semibold text-slate-800">Ringkasan dasar pajak</p>
                           <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                              {useUMKM && isSmallBusiness ? 'PPh Final UMKM' : 'Tarif umum'}
                           </span>
                        </div>
                        <dl className="space-y-3 text-sm">
                           <div className="flex items-center justify-between gap-4">
                              <dt className="text-slate-500">Peredaran bruto</dt>
                              <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(omzet)}</dd>
                           </div>
                        {useUMKM && isSmallBusiness ? (
                           <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                              <dt className="text-slate-500">Tarif final</dt>
                              <dd className="font-semibold text-slate-800">0,5% dari omzet</dd>
                           </div>
                        ) : (
                           <>
                              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                                 <dt className="text-slate-500">Laba komersial</dt>
                                 <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(commercialProfit)}</dd>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                 <dt className="text-slate-500">Koreksi fiskal</dt>
                                 <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(fiscalCorrection)}</dd>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                 <dt className="text-slate-500">PKP setelah koreksi</dt>
                                 <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(pkpFinal)}</dd>
                              </div>
                           </>
                        )}
                           {!useUMKM && isMediumBusiness && (
                              <>
                                 <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                                    <dt className="text-slate-500">Pajak atas bagian fasilitas 31E</dt>
                                    <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(facilityAmount)}</dd>
                                 </div>
                                 <div className="flex items-center justify-between gap-4">
                                    <dt className="text-slate-500">Pajak atas bagian tarif umum</dt>
                                    <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(nonFacilityAmount)}</dd>
                                 </div>
                              </>
                           )}
                           <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                              <dt className="text-slate-500">Tarif efektif terhadap omzet</dt>
                              <dd className="font-semibold tabular-nums text-slate-800">{effectiveRate.toFixed(2)}%</dd>
                           </div>
                        </dl>
                     </div>

                     <div className="flex items-start gap-3 rounded-[1.35rem] bg-blue-900/[0.04] p-4 ring-1 ring-blue-900/5">
                        <Info size={16} className="mt-0.5 shrink-0 text-blue-700" />
                        <div>
                           <p className="text-xs font-semibold leading-relaxed text-slate-800">{taxMethod}</p>
                           {!useUMKM && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                 {isSmallBusiness
                                    ? 'Fasilitas Pasal 31E: tarif 50% lebih rendah untuk seluruh PKP karena omzet sampai Rp4,8 miliar.'
                                    : isMediumBusiness
                                       ? 'Fasilitas Pasal 31E diterapkan proporsional pada bagian PKP yang sebanding dengan omzet Rp4,8 miliar.'
                                       : 'Tarif umum diterapkan tanpa fasilitas Pasal 31E karena omzet di atas Rp50 miliar.'}
                              </p>
                           )}
                        </div>
                     </div>
                  </div>

                  <div className="relative mt-6 flex flex-wrap items-center gap-3 border-t border-blue-900/10 pt-5 no-print">
                     <button
                        type="button"
                        data-report-trigger
                        onClick={() => setIsModalOpen(true)}
                        className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-900/10 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:bg-slate-50 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                     >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105">
                           <Printer size={14} />
                        </span>
                        Pratinjau laporan
                     </button>
                     <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaved}
                        className={`group ml-auto inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${isSaved ? 'bg-emerald-700 text-white' : 'bg-blue-700 text-white hover:-translate-y-0.5 hover:bg-blue-800'}`}
                     >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                           {isSaved ? <CheckIcon size={14} /> : <Save size={14} />}
                        </span>
                        {isSaved ? 'Tersimpan' : 'Simpan'}
                     </button>
                  </div>
               </div>
            </div>
            </div>

            <CalculationDetails>

                     <div className="rounded-[1.5rem] bg-white p-5 ring-1 ring-slate-900/5 sm:p-6">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Metode</p>
                        <h5 className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900">
                           <Info size={17} className="text-blue-600" /> Cara estimasi dihitung
                        </h5>

                        {useUMKM && isSmallBusiness ? (
                           <ul className="space-y-2 text-sm leading-relaxed text-slate-600">
                              <li>Skema final UMKM dipilih dan omzet setahun tidak melebihi Rp4,8 miliar.</li>
                              <li>PPh Final dihitung sebesar 0,5% dari peredaran bruto.</li>
                              <li>Skema ini tidak menghitung laba rugi atau koreksi fiskal.</li>
                           </ul>
                        ) : (
                           <ul className="space-y-2 text-sm leading-relaxed text-slate-600">
                              <li>PKP = laba komersial + koreksi fiskal bersih, dibulatkan ke bawah dalam ribuan rupiah dan tidak kurang dari Rp0.</li>
                              {isSmallBusiness && <li>Omzet sampai dengan Rp4,8 miliar: tarif efektif 11% atas seluruh PKP melalui fasilitas Pasal 31E.</li>}
                              {isMediumBusiness && <li>Omzet di atas Rp4,8 miliar sampai Rp50 miliar: fasilitas Pasal 31E dialokasikan proporsional; bagian fasilitas dikenai 11% dan sisanya 22%.</li>}
                              {!isSmallBusiness && !isMediumBusiness && <li>Omzet di atas Rp50 miliar: tarif umum 22% atas PKP.</li>}
                           </ul>
                        )}
                     </div>

                     {!useUMKM && (
                        <div className="rounded-[1.5rem] bg-slate-100/80 p-1.5 ring-1 ring-slate-900/5">
                           <div className="rounded-[calc(1.5rem-0.375rem)] bg-white p-5 sm:p-6">
                              <h5 className="mb-4 text-sm font-semibold text-slate-900">Rekonsiliasi laba fiskal</h5>
                              <dl className="space-y-3 text-sm">
                                 <div className="flex items-start justify-between gap-4">
                                    <dt className="text-slate-500">Laba komersial (omzet − HPP − biaya)</dt>
                                    <dd className="shrink-0 font-semibold tabular-nums text-slate-800">{formatCurrency(commercialProfit)}</dd>
                                 </div>
                                 <div className="flex items-start justify-between gap-4">
                                    <dt className="text-slate-500">Koreksi fiskal bersih</dt>
                                    <dd className="shrink-0 font-semibold tabular-nums text-slate-800">{formatCurrency(fiscalCorrection)}</dd>
                                 </div>
                                 <div className="flex items-start justify-between gap-4 border-t border-slate-100 pt-3 font-semibold">
                                    <dt className="text-slate-800">PKP setelah pembulatan</dt>
                                    <dd className="shrink-0 tabular-nums text-slate-900">{formatCurrency(pkpFinal)}</dd>
                                 </div>
                              </dl>
                           </div>
                        </div>
                     )}

            </CalculationDetails>
         </div>

         <PPhBadanResultModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            data={{
               omzet,
               hpp,
               expenses,
               fiscalCorrection,
               commercialProfit,
               pkpFinal,
               taxAmount,
               taxMethod,
               useUMKM,
               isSmallBusiness,
               isMediumBusiness
            }}
         />
      </>
   );
};

export default CalculatorPPHBadan;
