
import React, { useId, useState, useEffect } from 'react';
import { PROPERTY_TAX_CONFIG } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { RefreshCw, Info, Save, Printer, Copy, Check as CheckIcon, ChevronDown, FileText } from './Icons';
import BPHTBResultModal from './BPHTBResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
   onContextUpdate: (ctx: string) => void;
}

type PropertyRegion = 'DKI' | 'BODETABEK' | 'MANUAL';

// Helper for currency input display
const formatNumberInput = (value: number) => {
   if (value === 0) return '';
   return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorBPHTB: React.FC<Props> = ({ onContextUpdate }) => {
   const inputId = useId();
   const [price, setPrice] = useState(1000000000); // 1M
   const [displayPrice, setDisplayPrice] = useState(formatNumberInput(1000000000));
   const [region, setRegion] = useState<PropertyRegion>('DKI');
   const [customNPOPTKP, setCustomNPOPTKP] = useState(0);
   const [displayCustomNPOPTKP, setDisplayCustomNPOPTKP] = useState('');

   // Legal Fee Simulation State
   const [includeLegalFees, setIncludeLegalFees] = useState(false);
   const [notaryRate, setNotaryRate] = useState(0.01); // 1% Default

   const [isSaved, setIsSaved] = useState(false);
   const [isCopied, setIsCopied] = useState(false);
   const [isModalOpen, setIsModalOpen] = useState(false);

   // Logic
   let npoptkp = PROPERTY_TAX_CONFIG.NPOPTKP.REGIONAL;
   if (region === 'DKI') npoptkp = PROPERTY_TAX_CONFIG.NPOPTKP.DKI;
   if (region === 'BODETABEK') npoptkp = PROPERTY_TAX_CONFIG.NPOPTKP.BODETABEK;
   if (region === 'MANUAL') npoptkp = customNPOPTKP;

   // Seller Logic (PPh Final 2.5%)
   const pphAmount = price * PROPERTY_TAX_CONFIG.PPH_RATE;
   const sellerReceived = price - pphAmount;

   // Buyer Logic (BPHTB 5%)
   const npopKenaPajak = Math.max(0, price - npoptkp);
   const bphtbAmount = npopKenaPajak * PROPERTY_TAX_CONFIG.BPHTB_RATE;

   // Legal Fees Logic (PP 24/2016 & PP 128/2015)
   const notaryFee = includeLegalFees ? price * notaryRate : 0;
   const pnbpFee = includeLegalFees ? (price / 1000) + 50000 : 0; // (Nilai / 1000) + 50k
   const totalLegalFees = notaryFee + pnbpFee;

   const buyerCost = price + bphtbAmount + totalLegalFees;
   const formattedNotaryRate = (notaryRate * 100).toLocaleString('id-ID', { maximumFractionDigits: 2 });

   useEffect(() => {
      onContextUpdate(`
      Kalkulator: Pajak Jual Beli Rumah (BPHTB & PPh)
      Harga Transaksi: ${formatCurrency(price)}
      Wilayah NPOPTKP: ${region} (${formatCurrency(npoptkp)})
      
      Pihak Penjual (Seller):
      - PPh Final (2.5%): ${formatCurrency(pphAmount)}
      - Uang Bersih Diterima: ${formatCurrency(sellerReceived)}
      
      Pihak Pembeli (Buyer):
      - BPHTB (5%): ${formatCurrency(bphtbAmount)}
      ${includeLegalFees ? `- Biaya Notaris/PPAT (${(notaryRate * 100)}%): ${formatCurrency(notaryFee)}` : ''}
      ${includeLegalFees ? `- PNBP Balik Nama (BPN): ${formatCurrency(pnbpFee)}` : ''}
      - Total Biaya Pembelian: ${formatCurrency(buyerCost)}
    `);
   }, [price, region, customNPOPTKP, npoptkp, pphAmount, sellerReceived, npopKenaPajak, bphtbAmount, buyerCost, includeLegalFees, notaryRate, notaryFee, pnbpFee, onContextUpdate]);

   useEffect(() => { if (isSaved) setIsSaved(false); }, [price, region, customNPOPTKP, includeLegalFees, notaryRate]);

   const handleReset = () => {
      setPrice(0);
      setDisplayPrice('');
      setRegion('DKI');
      setCustomNPOPTKP(0);
      setDisplayCustomNPOPTKP('');
      setIncludeLegalFees(false);
      setNotaryRate(0.01);
      setIsSaved(false);
   };

   const handlePriceChange = (val: string) => {
      const cleanVal = val.replace(/[^0-9]/g, '');
      const numVal = cleanVal ? parseInt(cleanVal) : 0;
      setPrice(numVal);
      setDisplayPrice(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
   };

   const handleCustomNPOPTKPChange = (val: string) => {
      const cleanVal = val.replace(/[^0-9]/g, '');
      const numVal = cleanVal ? parseInt(cleanVal) : 0;
      setCustomNPOPTKP(numVal);
      setDisplayCustomNPOPTKP(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
   };

   const handleSave = () => {
      const details = `
Harga Transaksi: ${formatCurrency(price)}
NPOPTKP: ${formatCurrency(npoptkp)} (${region})
--------------------------------
Biaya Penjual (PPh 2.5%): ${formatCurrency(pphAmount)}
Biaya Pembeli (BPHTB 5%): ${formatCurrency(bphtbAmount)}
Biaya Legal (Est): ${formatCurrency(totalLegalFees)}
Total Pengeluaran Pembeli: ${formatCurrency(buyerCost)}
    `.trim();

      saveHistoryItem({
         type: TaxType.BPHTB,
         title: 'Pajak Jual Beli Rumah',
         summary: `Harga ${formatCurrency(price)}`,
         resultAmount: bphtbAmount + pphAmount, // Saving combined tax for reference
         details: details
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
   };

   const handleCopyResult = () => {
      const text = `
Estimasi Biaya Jual Beli Properti
------------------
Harga: ${formatCurrency(price)}

[PENJUAL]
PPh Final (2.5%): ${formatCurrency(pphAmount)}
Diterima Bersih: ${formatCurrency(sellerReceived)}

[PEMBELI]
BPHTB (5%): ${formatCurrency(bphtbAmount)}
${includeLegalFees ? `Legal & Admin: ${formatCurrency(totalLegalFees)}\n` : ''}Total Cash Needed: ${formatCurrency(buyerCost)}
    `.trim();

      navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
   };

   const INPUT_FIELD_STYLE = "h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10";
   const SELECTOR_CONTAINER_STYLE = "flex min-h-12 rounded-2xl border border-slate-200 bg-slate-50/80 p-1";
   const SELECTOR_BTN_STYLE = (isActive: boolean) => `flex min-h-10 flex-1 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isActive ? 'bg-white text-blue-800 shadow-[0_3px_10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]' : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'}`;

   return (
      <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
         <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
            <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
               <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
                  <header className="mb-6 flex items-start justify-between gap-4">
                     <div className="min-w-0">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Pajak pengalihan properti</p>
                        <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Data transaksi</h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Hitung estimasi BPHTB pembeli dan PPh Final penjual berdasarkan nilai transaksi dan NPOPTKP.</p>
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
                        <label htmlFor={`${inputId}-price`} className="mb-2 block text-sm font-semibold text-slate-700">Harga transaksi / NJOP</label>
                        <div className="relative group">
                           <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                           <input
                              id={`${inputId}-price`}
                              type="text"
                              inputMode="numeric"
                              value={displayPrice}
                              onChange={(e) => handlePriceChange(e.target.value)}
                              className={INPUT_FIELD_STYLE}
                              placeholder="0"
                           />
                        </div>
                        <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-slate-500">
                           <Info size={14} className="mt-0.5 shrink-0" />
                           Gunakan nilai tertinggi antara harga transaksi dan NJOP PBB.
                        </p>
                     </div>

                     <div>
                        <label htmlFor={`${inputId}-region`} className="mb-2 block text-sm font-semibold text-slate-700">Wilayah lokasi properti</label>
                        <div className="relative">
                           <select
                              id={`${inputId}-region`}
                              value={region}
                              onChange={(e) => {
                                 const value = e.target.value;
                                 if (value === 'DKI' || value === 'BODETABEK' || value === 'MANUAL') setRegion(value);
                              }}
                              className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                           >
                              <option value="DKI">DKI Jakarta · NPOPTKP Rp80 juta</option>
                              <option value="BODETABEK">Bodetabek · NPOPTKP Rp60 juta</option>
                              <option value="MANUAL">Wilayah lain · masukkan NPOPTKP</option>
                           </select>
                           <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                        </div>
                     </div>

                     {region === 'MANUAL' && (
                        <div>
                           <label htmlFor={`${inputId}-npoptkp`} className="mb-2 block text-sm font-semibold text-slate-700">NPOPTKP daerah</label>
                           <div className="relative group">
                              <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                              <input
                                 id={`${inputId}-npoptkp`}
                                 type="text"
                                 inputMode="numeric"
                                 value={displayCustomNPOPTKP}
                                 onChange={(e) => handleCustomNPOPTKPChange(e.target.value)}
                                 className={INPUT_FIELD_STYLE}
                                 placeholder="Contoh: 60.000.000"
                              />
                           </div>
                        </div>
                     )}

                     <div className={`overflow-hidden rounded-2xl border transition-all duration-300 ${includeLegalFees ? 'border-blue-200 bg-white' : 'border-slate-200 bg-slate-50/70'}`}>
                        <label htmlFor={`${inputId}-legal-fees`} className={`flex cursor-pointer items-center justify-between gap-3 p-4 transition-colors ${includeLegalFees ? 'bg-blue-50/60' : 'hover:bg-white'}`}>
                              <span className="flex min-w-0 items-center gap-3">
                                 <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${includeLegalFees ? 'bg-blue-100 text-blue-700' : 'bg-white text-slate-500'}`}>
                                    <FileText size={18} />
                                 </span>
                                 <span>
                                    <span className="block text-sm font-semibold text-slate-800">Sertakan simulasi biaya legal</span>
                                    <span className="mt-0.5 block text-xs text-slate-500">Notaris / PPAT dan PNBP balik nama</span>
                                 </span>
                              </span>
                           <input
                              id={`${inputId}-legal-fees`}
                              type="checkbox"
                              checked={includeLegalFees}
                              onChange={(e) => setIncludeLegalFees(e.target.checked)}
                              className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                           />
                        </label>

                        {includeLegalFees && (
                           <div className="border-t border-slate-200/80 p-4 sm:p-5">
                              <div className="mb-3 flex items-center justify-between gap-3">
                                 <p className="text-sm font-semibold text-slate-800">Tarif jasa notaris / PPAT</p>
                                 <p className="text-sm font-bold tabular-nums text-blue-800">{formattedNotaryRate}%</p>
                              </div>
                              <div role="group" aria-label="Tarif jasa notaris atau PPAT" className={SELECTOR_CONTAINER_STYLE}>
                                 {[
                                    { value: 0.005, label: '0,5%' },
                                    { value: 0.0075, label: '0,75%' },
                                    { value: 0.01, label: '1%' },
                                 ].map((option) => (
                                    <button
                                       key={option.value}
                                       type="button"
                                       aria-pressed={notaryRate === option.value}
                                       onClick={() => setNotaryRate(option.value)}
                                       className={SELECTOR_BTN_STYLE(notaryRate === option.value)}
                                    >
                                       {option.label}
                                    </button>
                                 ))}
                              </div>
                              <p className="mt-3 text-xs leading-5 text-slate-500">Estimasi jasa PPAT maksimal 1%. PNBP balik nama dihitung dengan rumus estimasi BPN.</p>
                           </div>
                        )}
                     </div>
                  </div>
               </section>

               <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
                  <section aria-labelledby={`${inputId}-result-heading`}>
                     <div className="flex items-start justify-between gap-3">
                        <div>
                           <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Hasil estimasi</p>
                           <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Total biaya pembeli</h3>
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

                     <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(buyerCost)}</p>
                     <p className="mt-1 text-xs leading-5 text-slate-500">Harga transaksi + BPHTB{includeLegalFees ? ' + estimasi biaya legal' : ''}.</p>

                     <div className="mt-5 rounded-2xl bg-white/80 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pihak pembeli</h4>
                        <dl className="space-y-3 text-sm">
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">Harga transaksi</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(price)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">BPHTB terutang</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(bphtbAmount)}</dd>
                           </div>
                           {includeLegalFees && (
                              <>
                                 <div className="flex items-start justify-between gap-3">
                                    <dt className="text-slate-600">Jasa notaris / PPAT</dt>
                                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(notaryFee)}</dd>
                                 </div>
                                 <div className="flex items-start justify-between gap-3">
                                    <dt className="text-slate-600">PNBP balik nama</dt>
                                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(pnbpFee)}</dd>
                                 </div>
                              </>
                           )}
                           <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                              <dt className="font-semibold text-slate-800">Total biaya pembeli</dt>
                              <dd className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(buyerCost)}</dd>
                           </div>
                        </dl>
                        <p className="mt-3 border-t border-slate-200/80 pt-3 text-xs leading-5 text-slate-500">NPOPTKP {region === 'MANUAL' ? '(manual)' : `(${region})`}: {formatCurrency(npoptkp)}</p>
                     </div>

                     <div className="mt-4 rounded-2xl bg-white/80 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">Ringkasan pihak penjual</h4>
                        <dl className="space-y-3 text-sm">
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">PPh Final · 2,5%</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(pphAmount)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                              <dt className="font-semibold text-slate-800">Penerimaan bersih</dt>
                              <dd className="text-right font-bold tabular-nums text-emerald-700">{formatCurrency(sellerReceived)}</dd>
                           </div>
                        </dl>
                     </div>

                     <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
                        <Info size={14} className="mt-0.5 shrink-0 text-blue-700" />
                        PPh Final merupakan kewajiban penjual dan tidak termasuk dalam total biaya pembeli.
                     </p>

                     <div className="no-print mt-5 grid grid-cols-2 gap-2">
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
                           onClick={handleSave}
                           disabled={isSaved}
                           className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98] ${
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
                        <Info size={16} className="text-blue-600" />
                        Metode Perhitungan (UU HKPD)
                     </h5>
                     <p className="leading-relaxed mb-3">
                        Transaksi properti dikenakan dua jenis pajak yang ditanggung masing-masing pihak.
                     </p>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                           <p className="text-xs font-bold text-slate-500 uppercase mb-1">Untuk Penjual (PPh):</p>
                           <code className="text-sm font-bold text-blue-700">
                              Harga x 2.5% (Final)
                           </code>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                           <p className="text-xs font-bold text-slate-500 uppercase mb-1">Untuk Pembeli (BPHTB):</p>
                           <code className="text-sm font-bold text-blue-700">
                              (Harga - NPOPTKP) x 5%
                           </code>
                        </div>
                     </div>
                  </div>

                  {/* Step 1: PPh Penjual */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">1. PPh Final (Tanggungan Penjual)</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Harga Transaksi</span>
                           <span className="font-bold text-slate-700">{formatCurrency(price)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-slate-200/60 pt-2 mt-1">
                           <span className="text-blue-700 font-bold">PPh Final (2.5%)</span>
                           <span className="font-bold text-blue-700">{formatCurrency(pphAmount)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 2: BPHTB Pembeli */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">2. BPHTB (Tanggungan Pembeli)</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Harga Transaksi</span>
                           <span className="font-bold text-slate-700">{formatCurrency(price)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>NPOPTKP ({region})</span>
                           <span className="font-bold text-red-500">- {formatCurrency(npoptkp)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-slate-200/60 pt-2">
                           <span>NPOP Kena Pajak</span>
                           <span className="font-bold text-slate-900">{formatCurrency(npopKenaPajak)}</span>
                        </div>
                        <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200/60 mt-1">
                           <span className="text-blue-600 font-bold">BPHTB Terutang (5%)</span>
                           <span className="font-bold text-blue-600">{formatCurrency(bphtbAmount)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 3: Biaya Legal (Optional) */}
                  {includeLegalFees && (
                     <div className="relative pl-6 border-l-2 border-slate-200">
                        <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                        <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">3. Biaya Legal & Administrasi</h5>
                        <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                           <div className="flex justify-between items-center">
                              <span>Jasa Notaris/PPAT ({(notaryRate * 100)}%)</span>
                              <span className="font-bold text-slate-700">{formatCurrency(notaryFee)}</span>
                           </div>
                           <div className="flex justify-between items-center">
                              <span>PNBP Balik Nama (Rumus BPN)</span>
                              <span className="font-bold text-slate-700">{formatCurrency(pnbpFee)}</span>
                           </div>
                           <p className="text-[10px] text-slate-400 mt-1 italic">
                              *PNBP = ({formatCurrency(price)} / 1000) + Rp 50.000
                           </p>
                           <div className="flex justify-between items-center border-t border-slate-200/60 pt-2 mt-1">
                              <span className="text-blue-700 font-bold">Total Biaya Legal</span>
                              <span className="font-bold text-blue-700">{formatCurrency(totalLegalFees)}</span>
                           </div>
                        </div>
                     </div>
                  )}

         </CalculationDetails>

         <BPHTBResultModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            data={{
               price,
               region,
               npoptkp,
               pphAmount,
               sellerReceived,
               bphtbAmount,
               includeLegalFees,
               notaryFee,
               pnbpFee,
               totalLegalFees,
               buyerCost
            }}
         />
      </div>
   );
};

export default CalculatorBPHTB;
