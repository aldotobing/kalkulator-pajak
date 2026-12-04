
import React, { useId, useState, useEffect } from 'react';
import { NPPN_PROFESSIONS, PTKP_BASE, PTKP_MARRIED, PTKP_PER_CHILD, PPH21_BRACKETS } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { MaritalStatus, TaxType } from '../types';
import { RefreshCw, Info, Save, Printer, Copy, ChevronDown, Check as CheckIcon } from './Icons';
import FreelancerResultModal from './FreelancerResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
   onContextUpdate: (ctx: string) => void;
}

// Helper for currency input display
const formatNumberInput = (value: number) => {
   if (value === 0) return '';
   return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorNPPN: React.FC<Props> = ({ onContextUpdate }) => {
   const inputId = useId();
   const [grossIncome, setGrossIncome] = useState(500000000); // 500jt annual
   const [displayGross, setDisplayGross] = useState(formatNumberInput(500000000));
   const [professionId, setProfessionId] = useState(NPPN_PROFESSIONS[0].id);
   const [maritalStatus, setMaritalStatus] = useState(MaritalStatus.TK);
   const [children, setChildren] = useState(0);

   const [isSaved, setIsSaved] = useState(false);
   const [isCopied, setIsCopied] = useState(false);

   // Calculation Logic
   const profession = NPPN_PROFESSIONS.find(p => p.id === professionId) || NPPN_PROFESSIONS[0];
   const normaRate = profession.rate;

   // 1. Net Income (Penghasilan Neto) using Norma
   const netIncome = grossIncome * normaRate;

   // 2. PTKP
   let ptkp = PTKP_BASE;
   if (maritalStatus === MaritalStatus.K) ptkp += PTKP_MARRIED;
   ptkp += Math.min(children, 3) * PTKP_PER_CHILD;

   // 3. PKP
   let pkp = Math.floor((netIncome - ptkp) / 1000) * 1000;
   if (pkp < 0) pkp = 0;

   // 4. Progressive Tax (PPh 21 Brackets)
   let remainingPkp = pkp;
   let annualTax = 0;
   const taxLayers = [];
   let previousLimit = 0;

   for (const bracket of PPH21_BRACKETS) {
      if (remainingPkp <= 0) break;
      const range = bracket.limit - previousLimit;
      const taxableAmount = Math.min(remainingPkp, range);
      const taxForLayer = taxableAmount * bracket.rate;

      taxLayers.push({
         layer: `${(bracket.rate * 100)}%`,
         rate: bracket.rate,
         amount: taxForLayer
      });

      annualTax += taxForLayer;
      remainingPkp -= taxableAmount;
      previousLimit = bracket.limit;
   }

   useEffect(() => {
      onContextUpdate(`
      Kalkulator: PPh Freelancer (Pekerjaan Bebas / NPPN)
      Profesi: ${profession.label}
      Omzet Bruto (Tahun): ${formatCurrency(grossIncome)}
      Norma Penghitungan: ${(normaRate * 100).toFixed(0)}%
      Penghasilan Neto: ${formatCurrency(netIncome)}
      Status: ${maritalStatus}/${children}
      PTKP: ${formatCurrency(ptkp)}
      PKP: ${formatCurrency(pkp)}
      Pajak Terutang (Tahun): ${formatCurrency(annualTax)}
    `);
   }, [grossIncome, professionId, maritalStatus, children, netIncome, ptkp, pkp, annualTax, normaRate, profession, onContextUpdate]);

   useEffect(() => { if (isSaved) setIsSaved(false); }, [grossIncome, professionId, maritalStatus, children]);

   const handleReset = () => {
      setGrossIncome(0);
      setDisplayGross('');
      setProfessionId(NPPN_PROFESSIONS[0].id);
      setMaritalStatus(MaritalStatus.TK);
      setChildren(0);
      setIsSaved(false);
   };

   const handleNumberChange = (val: string) => {
      const cleanVal = val.replace(/[^0-9]/g, '');
      const numVal = cleanVal ? parseInt(cleanVal) : 0;
      setGrossIncome(numVal);
      setDisplayGross(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
   };

   const handleSave = () => {
      const details = `
Profesi: ${profession.label}
Norma: ${(normaRate * 100).toFixed(0)}%
Omzet Bruto: ${formatCurrency(grossIncome)}
Status: ${maritalStatus}/${children}
--------------------------------
Neto (Bruto x Norma): ${formatCurrency(netIncome)}
PTKP: ${formatCurrency(ptkp)}
PKP: ${formatCurrency(pkp)}
Pajak Terutang: ${formatCurrency(annualTax)}
    `.trim();

      saveHistoryItem({
         type: TaxType.NPPN,
         title: 'PPh Freelancer',
         summary: `${profession.label} - ${formatCurrency(grossIncome)}`,
         resultAmount: annualTax,
         details: details
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
   };

   const handleCopyResult = () => {
      const text = `
Estimasi Pajak Freelancer (NPPN)
------------------
Profesi: ${profession.label} (${(normaRate * 100)}%)
Omzet: ${formatCurrency(grossIncome)}
Neto: ${formatCurrency(netIncome)}
Status: ${maritalStatus}/${children}

Pajak Terutang: ${formatCurrency(annualTax)}
    `.trim();

      navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
   };

   const [isModalOpen, setIsModalOpen] = useState(false);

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
            <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
               <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
                  <header className="mb-6 flex items-start justify-between gap-4">
                     <div className="min-w-0">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">PPh freelancer · NPPN</p>
                        <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung pajak usaha bebas</h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Estimasi PPh tahunan berdasarkan omzet, norma profesi, dan profil pajak Anda.</p>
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
                        <label htmlFor={`${inputId}-income`} className={LABEL_STYLE}>Peredaran bruto <span className="font-normal text-slate-500">/ tahun</span></label>
                        <div className={INPUT_CONTAINER_STYLE}>
                           <span aria-hidden="true" className={INPUT_ICON_STYLE}>Rp</span>
                           <input
                              id={`${inputId}-income`}
                              type="text"
                              inputMode="numeric"
                              value={displayGross}
                              onChange={(e) => handleNumberChange(e.target.value)}
                              className={INPUT_FIELD_STYLE}
                              placeholder="0"
                           />
                        </div>
                        {grossIncome > 4800000000 && (
                           <p role="alert" className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
                              <Info size={15} className="mt-0.5 shrink-0" />
                              Omzet melebihi Rp4,8 miliar per tahun. Wajib pembukuan dan tidak dapat menggunakan NPPN.
                           </p>
                        )}
                     </div>

                     <div>
                        <label htmlFor={`${inputId}-profession`} className={LABEL_STYLE}>Jenis pekerjaan / profesi</label>
                        <div className="relative">
                           <select
                              id={`${inputId}-profession`}
                              value={professionId}
                              onChange={(e) => setProfessionId(e.target.value)}
                              className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                           >
                              {NPPN_PROFESSIONS.map((p) => (
                                 <option key={p.id} value={p.id}>{p.label} (Norma {(p.rate * 100)}%)</option>
                              ))}
                           </select>
                           <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                        </div>
                        <p className="mt-2 text-xs leading-5 text-slate-500">Tarif norma yang dipakai: {(normaRate * 100)}%.</p>
                     </div>
                  </div>
               </section>

               <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-span-2 lg:border-l lg:border-t-0">
                  <section aria-labelledby={`${inputId}-result-heading`}>
                     <div className="flex items-start justify-between gap-3">
                        <div>
                           <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Estimasi pajak tahunan</p>
                           <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">PPh terutang</h3>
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

                     <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(annualTax)}</p>
                     <p className="mt-1 text-xs text-slate-500">Perkiraan pajak setahun setelah pengurangan PTKP.</p>

                     <div className="mt-5 rounded-2xl bg-white/80 p-4">
                        <div>
                           <p className="text-xs font-semibold text-slate-700">Penghasilan neto diakui</p>
                           <p className="mt-1 break-words text-xl font-bold tabular-nums text-slate-900">{formatCurrency(netIncome)}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
                           <span className="text-sm text-slate-600">Tarif norma · {profession.label}</span>
                           <span className="shrink-0 text-base font-bold tabular-nums text-slate-900">{(normaRate * 100)}%</span>
                        </div>
                     </div>

                     <div className="mt-4 rounded-2xl bg-white/80 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">Ringkasan penghasilan</h4>
                        <dl className="space-y-3 text-sm">
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">Peredaran bruto</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(grossIncome)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">PTKP · {maritalStatus}/{children}</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(ptkp)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                              <dt className="font-semibold text-slate-800">PKP</dt>
                              <dd className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(pkp)}</dd>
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
                           {isSaved ? <CheckIcon size={15} /> : <Save size={15} />}
                           {isSaved ? 'Tersimpan' : 'Simpan'}
                        </button>
                     </div>
                  </section>
               </aside>

               <section aria-label="Profil pajak" className="border-t border-slate-200/80 px-5 sm:px-7 lg:col-start-1 lg:row-start-2">
                  <details className="group">
                     <summary className="flex cursor-pointer list-none flex-col gap-2 py-4 transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:flex-row sm:items-center sm:justify-between">
                        <span>
                           <span className="block text-sm font-semibold text-slate-800">Profil pajak</span>
                           <span className="mt-1 block text-xs text-slate-500">Status perkawinan dan jumlah tanggungan.</span>
                        </span>
                        <span className="flex w-full items-center justify-between gap-2 text-xs font-semibold text-slate-600 sm:w-auto">
                           {maritalStatus}/{children} · {children === 1 ? '1 tanggungan' : `${children} tanggungan`}
                           <ChevronDown size={16} aria-hidden="true" className="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-open:rotate-180" />
                        </span>
                     </summary>

                     <div className="grid gap-5 pb-5 sm:grid-cols-2">
                        <fieldset className="space-y-2 border-0 p-0">
                           <legend className={LABEL_STYLE}>Status perkawinan</legend>
                           <div role="group" aria-label="Status perkawinan" className={SELECTOR_CONTAINER_STYLE}>
                              <button type="button" aria-pressed={maritalStatus === MaritalStatus.TK} onClick={() => setMaritalStatus(MaritalStatus.TK)} className={SELECTOR_BTN_STYLE(maritalStatus === MaritalStatus.TK)}>TK</button>
                              <button type="button" aria-pressed={maritalStatus === MaritalStatus.K} onClick={() => setMaritalStatus(MaritalStatus.K)} className={SELECTOR_BTN_STYLE(maritalStatus === MaritalStatus.K)}>K</button>
                              <button type="button" aria-pressed={maritalStatus === MaritalStatus.HB} onClick={() => setMaritalStatus(MaritalStatus.HB)} className={SELECTOR_BTN_STYLE(maritalStatus === MaritalStatus.HB)}>HB</button>
                           </div>
                           <p className="text-xs leading-5 text-slate-500">TK: tidak kawin · K: kawin · HB: hidup berpisah.</p>
                        </fieldset>

                        <fieldset className="space-y-2 border-0 p-0">
                           <legend className={LABEL_STYLE}>Jumlah tanggungan</legend>
                           <div role="group" aria-label="Jumlah tanggungan" className={SELECTOR_CONTAINER_STYLE}>
                              {[0, 1, 2, 3].map((num) => (
                                 <button key={num} type="button" aria-label={`${num} tanggungan`} aria-pressed={children === num} onClick={() => setChildren(num)} className={SELECTOR_BTN_STYLE(children === num)}>{num}</button>
                              ))}
                           </div>
                        </fieldset>
                     </div>
                  </details>
               </section>
            </div>
         </div>

         <CalculationDetails>

                  {/* Logic Explanation Block */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60">
                     <h5 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <Info size={16} className="text-blue-600" />
                        Metode Perhitungan (Alur Logika)
                     </h5>
                     <p className="leading-relaxed mb-3">
                        Penggunaan Norma Penghitungan Penghasilan Neto (NPPN) menyederhanakan proses tanpa perlu pembukuan biaya detail.
                     </p>
                     <ol className="list-decimal list-inside space-y-1 font-medium">
                        <li><strong>Omzet Bruto</strong> setahun dikalikan <strong>Tarif Norma</strong> (misal 50%) untuk dapat <strong>Neto</strong>.</li>
                        <li>Neto dikurangi <strong>PTKP</strong> sesuai status pernikahan.</li>
                        <li>Hasilnya (PKP) dikalikan tarif pajak progresif umum (Pasal 17).</li>
                     </ol>
                  </div>

                  {/* Step 1: Norma */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">1. Hitung Penghasilan Neto</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Omzet Bruto</span>
                           <span className="font-bold text-slate-700">{formatCurrency(grossIncome)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Tarif Norma ({profession.label})</span>
                           <span className="font-bold text-slate-700">x {(normaRate * 100)}%</span>
                        </div>
                        <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200/60 pt-2 mt-1">
                           <span>Penghasilan Neto</span>
                           <span>{formatCurrency(netIncome)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 2: PKP */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">2. Penghasilan Kena Pajak (PKP)</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Penghasilan Neto</span>
                           <span className="font-bold text-slate-700">{formatCurrency(netIncome)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 font-medium">
                           <span>PTKP ({maritalStatus}/{children})</span>
                           <span>- {formatCurrency(ptkp)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-slate-900 text-base mt-1 border-t border-slate-200/60 pt-3">
                           <span>PKP (Neto - PTKP)</span>
                           <span>{formatCurrency(pkp)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 3: Layers */}
                  <div className="relative pl-6 border-l-2 border-slate-200 pb-2">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">3. Perhitungan Pajak Progresif</h5>
                     <div className="space-y-2">
                        {taxLayers.length > 0 ? taxLayers.map((layer, idx) => (
                           <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 flex justify-between items-center">
                              <div className="flex flex-col">
                                 <span className="font-bold text-blue-700">Lapisan {idx + 1} ({layer.layer})</span>
                              </div>
                              <span className="font-bold text-slate-800">{formatCurrency(layer.amount)}</span>
                           </div>
                        )) : (
                           <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-slate-500 italic">
                              Tidak ada pajak terutang (PKP Nol).
                           </div>
                        )}
                     </div>
                  </div>

                  {/* Step 4: Summary (New) */}
                  <div className="relative pl-6 border-l-2 border-slate-200 pt-2">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">4. Ringkasan Akhir</h5>
                     <div className="bg-blue-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-blue-100">
                        <div className="flex justify-between items-center">
                           <span>Penghasilan Bruto (Omzet)</span>
                           <span className="font-bold text-slate-700">{formatCurrency(grossIncome)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-blue-200 pt-3 mt-1">
                           <span className="text-blue-800 font-bold">Total Pajak Terutang</span>
                           <span className="font-black text-blue-700 text-lg">{formatCurrency(annualTax)}</span>
                        </div>
                     </div>
                  </div>

         </CalculationDetails>

         <FreelancerResultModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            data={{
               grossIncome,
               professionLabel: profession.label,
               normaRate,
               netIncome,
               maritalStatus,
               children,
               ptkp,
               pkp,
               annualTax,
               taxLayers
            }}
         />
      </div>
   );
};

export default CalculatorNPPN;
