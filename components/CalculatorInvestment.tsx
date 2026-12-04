import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportTotal, ReportNotes } from './ReportContent';

import React, { useId, useState, useEffect } from 'react';
import { INVESTMENT_RATES } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { TrendingUp, RefreshCw, Info, Save, Printer, Copy, Check as CheckIcon } from './Icons';
import CalculationDetails from './CalculationDetails';

interface Props {
   onContextUpdate: (ctx: string) => void;
}

// Helper for currency input display
const formatNumberInput = (value: number) => {
   if (value === 0) return '';
   return new Intl.NumberFormat('id-ID').format(value);
};

type AssetType = 'CRYPTO' | 'STOCK' | 'GOLD' | 'BOND' | 'P2P';

const CalculatorInvestment: React.FC<Props> = ({ onContextUpdate }) => {
   const inputId = useId();
   const [isReportOpen, setIsReportOpen] = useState(false);
   const [amount, setAmount] = useState(10000000);
   const [displayAmount, setDisplayAmount] = useState(formatNumberInput(10000000));
   const [assetType, setAssetType] = useState<AssetType>('CRYPTO');

   // Crypto Specific
   const [isRegistered, setIsRegistered] = useState(true); // Bappebti Registered?

   // Gold/P2P Specific
   const [hasNPWP, setHasNPWP] = useState(true);

   const [isSaved, setIsSaved] = useState(false);
   const [isCopied, setIsCopied] = useState(false);

   // Logic
   let taxAmount = 0;
   let rateDescription = '';
   let legalBasis = '';
   let resultDetails = [];

   switch (assetType) {
      case 'CRYPTO':
         const cryptoRates = isRegistered ? INVESTMENT_RATES.CRYPTO.REGISTERED : INVESTMENT_RATES.CRYPTO.UNREGISTERED;
         const pphCrypto = amount * cryptoRates.pph;
         const ppnCrypto = amount * cryptoRates.ppn;
         taxAmount = pphCrypto + ppnCrypto;
         rateDescription = isRegistered
            ? `Exchange Terdaftar: PPh ${(cryptoRates.pph * 100).toFixed(1)}% + PPN ${(cryptoRates.ppn * 100).toFixed(2)}%`
            : `Exchange Non-Terdaftar: PPh ${(cryptoRates.pph * 100).toFixed(1)}% + PPN ${(cryptoRates.ppn * 100).toFixed(2)}%`;
         legalBasis = 'PMK 68/PMK.03/2022';
         resultDetails.push({ label: 'PPh 22 Final', val: pphCrypto });
         resultDetails.push({ label: 'PPN', val: ppnCrypto });
         break;

      case 'STOCK':
         // Sell Tax 0.1%
         taxAmount = amount * INVESTMENT_RATES.STOCK.SELL;
         rateDescription = `PPh Final Penjualan Saham: ${(INVESTMENT_RATES.STOCK.SELL * 100).toFixed(1)}%`;
         legalBasis = 'UU PPh Pasal 4 Ayat (2)';
         resultDetails.push({ label: 'PPh Final (0.1%)', val: taxAmount });
         break;

      case 'GOLD':
         // Buy Tax
         const goldRate = hasNPWP ? INVESTMENT_RATES.GOLD.BUY_NPWP : INVESTMENT_RATES.GOLD.BUY_NON_NPWP;
         taxAmount = amount * goldRate;
         rateDescription = `PPh 22 Pembelian Emas (${hasNPWP ? 'NPWP' : 'Non-NPWP'}): ${(goldRate * 100).toFixed(2)}%`;
         legalBasis = 'PMK 48 Tahun 2023';
         resultDetails.push({ label: 'PPh 22', val: taxAmount });
         break;

      case 'BOND':
         // Interest/Coupon Tax
         taxAmount = amount * INVESTMENT_RATES.BOND.COUPON;
         rateDescription = `PPh Final Bunga Obligasi: ${(INVESTMENT_RATES.BOND.COUPON * 100).toFixed(0)}%`;
         legalBasis = 'PP 91 Tahun 2021';
         resultDetails.push({ label: 'PPh Final', val: taxAmount });
         break;

      case 'P2P':
         // Lender Interest Tax
         const p2pRate = hasNPWP ? INVESTMENT_RATES.P2P.LENDER_NPWP : INVESTMENT_RATES.P2P.LENDER_NON_NPWP;
         taxAmount = amount * p2pRate;
         rateDescription = `PPh 23 Bunga P2P (${hasNPWP ? 'NPWP' : 'Non-NPWP'}): ${(p2pRate * 100).toFixed(0)}%`;
         legalBasis = 'PMK 69/PMK.03/2022';
         resultDetails.push({ label: 'PPh 23', val: taxAmount });
         break;
   }

   const netReceived = amount - taxAmount;

   useEffect(() => {
      onContextUpdate(`
      Kalkulator: Pajak Investasi & Aset Digital
      Jenis Aset: ${assetType}
      Nilai Transaksi/Bunga: ${formatCurrency(amount)}
      Status: ${isRegistered ? 'Terdaftar' : 'Non-Terdaftar'} (Crypto only), ${hasNPWP ? 'NPWP' : 'Non-NPWP'}
      Tarif: ${rateDescription}
      Total Pajak: ${formatCurrency(taxAmount)}
      Dasar Hukum: ${legalBasis}
    `);
   }, [amount, assetType, isRegistered, hasNPWP, taxAmount, rateDescription, legalBasis, onContextUpdate]);

   useEffect(() => { if (isSaved) setIsSaved(false); }, [amount, assetType, isRegistered, hasNPWP]);

   const handleReset = () => {
      setAmount(0);
      setDisplayAmount('');
      setAssetType('CRYPTO');
      setIsRegistered(true);
      setHasNPWP(true);
      setIsSaved(false);
   };

   const handleNumberChange = (val: string) => {
      const cleanVal = val.replace(/[^0-9]/g, '');
      const numVal = cleanVal ? parseInt(cleanVal) : 0;
      setAmount(numVal);
      setDisplayAmount(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
   };

   const handleSave = () => {
      const details = `
Jenis Aset: ${assetType}
Nilai Dasar: ${formatCurrency(amount)}
Kondisi: ${assetType === 'CRYPTO' ? (isRegistered ? 'Exchange Terdaftar' : 'Illegal/Foreign Exch') : (hasNPWP ? 'Ada NPWP' : 'Non NPWP')}
Tarif: ${rateDescription}
--------------------------------
Total Pajak: ${formatCurrency(taxAmount)}
    `.trim();

      saveHistoryItem({
         type: TaxType.INVESTMENT,
         title: `Pajak Investasi (${assetType})`,
         summary: `${formatCurrency(amount)}`,
         resultAmount: taxAmount,
         details: details
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
   };

   const handleCopyResult = () => {
      const text = `
Estimasi Pajak Investasi (${assetType})
------------------
Nilai: ${formatCurrency(amount)}
Kategori: ${rateDescription}

Total Pajak: ${formatCurrency(taxAmount)}
    `.trim();

      navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
   };

   const tabs: { id: AssetType; label: string }[] = [
      { id: 'CRYPTO', label: 'Kripto' },
      { id: 'STOCK', label: 'Saham' },
      { id: 'GOLD', label: 'Emas' },
      { id: 'BOND', label: 'Obligasi' },
      { id: 'P2P', label: 'P2P' },
   ];

   return (
      <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
         <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
            <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
               <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
                  <header className="mb-6 flex items-start justify-between gap-4">
                     <div className="min-w-0">
                        <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">
                           <TrendingUp size={14} />
                           Pajak investasi & aset
                        </p>
                        <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung pajak investasi</h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Pilih jenis aset dan masukkan nilai transaksi atau penghasilan yang menjadi dasar pajak.</p>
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
                     <fieldset className="space-y-2 border-0 p-0">
                        <legend className="text-sm font-semibold text-slate-800">Jenis aset</legend>
                        <div role="group" aria-label="Jenis aset investasi" className="flex min-h-12 flex-nowrap gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/80 p-1">
                           {tabs.map((tab) => {
                              const selected = assetType === tab.id;

                              return (
                                 <button
                                    key={tab.id}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setAssetType(tab.id)}
                                    className={`flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-2.5 text-xs font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.98] sm:flex-1 sm:text-sm ${
                                       selected
                                          ? 'bg-white text-blue-800 shadow-[0_3px_10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
                                          : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                                    }`}
                                 >
                                    {tab.label}
                                 </button>
                              );
                           })}
                        </div>
                        <p className="text-xs leading-5 text-slate-500">Tarif mengikuti jenis aset yang dipilih.</p>
                     </fieldset>

                     <section aria-labelledby={`${inputId}-amount-heading`}>
                        <div className="mb-4">
                           <h3 id={`${inputId}-amount-heading`} className="text-sm font-semibold text-slate-800">Nilai pengenaan pajak</h3>
                           <p className="mt-1 text-xs text-slate-500">Masukkan nominal bruto sebelum pajak.</p>
                        </div>
                        <label htmlFor={`${inputId}-amount`} className="mb-2 block text-sm font-semibold text-slate-700">
                           {assetType === 'CRYPTO' && 'Nilai transaksi (beli/jual)'}
                           {assetType === 'STOCK' && 'Nilai transaksi penjualan'}
                           {assetType === 'GOLD' && 'Harga pembelian emas'}
                           {assetType === 'BOND' && 'Nilai kupon/bunga diterima'}
                           {assetType === 'P2P' && 'Total bunga diterima'}
                        </label>
                        <div className="relative group">
                           <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                           <input
                              id={`${inputId}-amount`}
                              type="text"
                              inputMode="numeric"
                              value={displayAmount}
                              onChange={(e) => handleNumberChange(e.target.value)}
                              className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                              placeholder="0"
                           />
                        </div>
                     </section>

                     {assetType === 'CRYPTO' && (
                        <div className="no-print">
                           <button
                              type="button"
                              role="switch"
                              aria-checked={isRegistered}
                              onClick={() => setIsRegistered(!isRegistered)}
                              className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                           >
                              <span>
                                 <span className="block text-sm font-semibold text-slate-800">Exchange terdaftar Bappebti</span>
                                 <span className="mt-1 block text-xs text-slate-500">
                                    {isRegistered ? 'Tarif gabungan 0,21%.' : 'Exchange tidak terdaftar · tarif gabungan 0,42%.'}
                                 </span>
                              </span>
                              <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${isRegistered ? 'bg-blue-700' : 'bg-slate-300'}`}>
                                 <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${isRegistered ? 'translate-x-5' : 'translate-x-0'}`} />
                              </span>
                           </button>
                        </div>
                     )}

                     {(assetType === 'GOLD' || assetType === 'P2P') && (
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
                                 <span className="mt-1 block text-xs text-slate-500">
                                    {hasNPWP ? 'Tarif normal berlaku.' : 'Tanpa NPWP, tarif lebih tinggi.'}
                                 </span>
                              </span>
                              <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${hasNPWP ? 'bg-blue-700' : 'bg-slate-300'}`}>
                                 <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${hasNPWP ? 'translate-x-5' : 'translate-x-0'}`} />
                              </span>
                           </button>
                        </div>
                     )}

                     <div className="print-only pt-2">
                        <span className="text-xs font-bold uppercase text-slate-400">Status perhitungan</span>
                        <p className="font-semibold">
                           {assetType === 'CRYPTO'
                              ? isRegistered ? 'Exchange terdaftar Bappebti' : 'Exchange tidak terdaftar'
                              : assetType === 'GOLD' || assetType === 'P2P'
                                 ? hasNPWP ? 'Memiliki NPWP' : 'Tidak memiliki NPWP'
                                 : tabs.find((tab) => tab.id === assetType)?.label}
                        </p>
                     </div>
                  </div>
               </section>

               <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
                  <section aria-labelledby={`${inputId}-result-heading`}>
                     <div>
                        <div className="flex items-start justify-between gap-3">
                           <div>
                              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Hasil estimasi</p>
                              <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Total pajak investasi</h3>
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
                     </div>

                     <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(taxAmount)}</p>
                     <p className="mt-1 text-xs leading-5 text-slate-500">{rateDescription}</p>

                     <div className="mt-5 rounded-2xl bg-white/80 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pajak</h4>
                        <dl className="space-y-3 text-sm">
                           {resultDetails.map((detail) => (
                              <div key={detail.label} className="flex items-start justify-between gap-3">
                                 <dt className="text-slate-600">{detail.label}</dt>
                                 <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(detail.val)}</dd>
                              </div>
                           ))}
                           <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                              <dt className="font-semibold text-slate-800">Dasar perhitungan</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(amount)}</dd>
                           </div>
                        </dl>
                     </div>

                     <div className="mt-4 flex items-start gap-2 rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-3 text-xs leading-5 text-blue-900">
                        <Info size={15} className="mt-0.5 shrink-0 text-blue-700" />
                        <p>Dasar hukum: <span className="font-semibold">{legalBasis}</span>. Hasil merupakan estimasi sesuai skenario yang dipilih.</p>
                     </div>

                     <div className="no-print mt-5 grid grid-cols-2 gap-2">
                        <button
                           type="button"
                           data-report-trigger
                           onClick={() => setIsReportOpen(true)}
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
            <div className="space-y-5">
               <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Info size={16} className="text-blue-700" />
                  Cara kerja pajak investasi
               </h4>

               {assetType === 'CRYPTO' && (
                  <ul className="list-disc list-inside space-y-2 text-sm leading-6 text-slate-600 marker:text-blue-600">
                     <li>Pajak kripto terdiri dari PPh Pasal 22 Final dan PPN.</li>
                     <li>Dipungut oleh exchanger saat transaksi beli, jual, atau swap.</li>
                     <li>Tarif bergantung pada status penyelenggara yang dipilih di atas.</li>
                  </ul>
               )}

               {assetType === 'STOCK' && (
                  <ul className="list-disc list-inside space-y-2 text-sm leading-6 text-slate-600 marker:text-blue-600">
                     <li>Pajak saham dikenakan saat penjualan, bukan pembelian.</li>
                     <li>PPh Final dihitung sebesar 0,1% dari nilai bruto transaksi.</li>
                     <li>Pajak umumnya dipotong otomatis oleh sekuritas atau broker.</li>
                  </ul>
               )}

               {assetType === 'GOLD' && (
                  <ul className="list-disc list-inside space-y-2 text-sm leading-6 text-slate-600 marker:text-blue-600">
                     <li>PPh 22 dikenakan pada pembelian emas batangan.</li>
                     <li>Tarif pembelian mengikuti status NPWP yang dipilih.</li>
                     <li>Perhitungan ini tidak mencakup pajak penjualan kembali (buyback).</li>
                  </ul>
               )}

               {assetType === 'BOND' && (
                  <ul className="list-disc list-inside space-y-2 text-sm leading-6 text-slate-600 marker:text-blue-600">
                     <li>Pajak dikenakan atas kupon atau bunga obligasi yang diterima.</li>
                     <li>PPh Final dihitung sebesar 10% dari nilai bunga bruto.</li>
                     <li>Pajak dipotong saat bunga dibayarkan.</li>
                  </ul>
               )}

               {assetType === 'P2P' && (
                  <ul className="list-disc list-inside space-y-2 text-sm leading-6 text-slate-600 marker:text-blue-600">
                     <li>Bunga yang diterima pemberi pinjaman (lender) menjadi dasar perhitungan.</li>
                     <li>Tarif PPh 23 mengikuti status NPWP yang dipilih.</li>
                     <li>Penyelenggara platform dapat memberikan bukti potong pajak.</li>
                  </ul>
               )}
            </div>
         </CalculationDetails>

         <ReportModal
            isOpen={isReportOpen}
            onClose={() => setIsReportOpen(false)}
            title="Laporan pajak investasi"
            subtitle={tabs.find((tab) => tab.id === assetType)?.label}
         >
            <ReportTotal label="Total estimasi pajak" value={formatCurrency(taxAmount)} />
            <ReportSection title="Data transaksi">
               <ReportRows
                  rows={[
                     {
                        label:
                           assetType === 'BOND' || assetType === 'P2P'
                              ? 'Bunga / kupon bruto'
                              : 'Nilai transaksi',
                        value: formatCurrency(amount),
                     },
                     ...(assetType === 'CRYPTO'
                        ? [{ label: 'Status penyelenggara', value: isRegistered ? 'Terdaftar' : 'Non-terdaftar' }]
                        : []),
                     ...(assetType === 'GOLD' || assetType === 'P2P'
                        ? [{ label: 'Status NPWP', value: hasNPWP ? 'Memiliki NPWP' : 'Tidak memiliki NPWP' }]
                        : []),
                     { label: 'Tarif perhitungan', value: rateDescription },
                  ]}
               />
            </ReportSection>
            <ReportSection title="Rincian pajak">
               <ReportRows
                  rows={resultDetails.map((item) => ({ label: item.label, value: formatCurrency(item.val) }))}
               />
            </ReportSection>

            <ReportNotes>
               <p>Acuan pada kalkulator: {legalBasis}.</p>
               <p>
                  Nilai di atas mengikuti skenario yang dipilih dan belum mencakup biaya layanan atau
                  transaksi.
               </p>
            </ReportNotes>
         </ReportModal>
      </div>
   );
};

export default CalculatorInvestment;
