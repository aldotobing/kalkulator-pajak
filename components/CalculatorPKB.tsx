
import React, { useId, useState, useEffect } from 'react';
import { PKB_PROGRESSIVE_RATES, PKB_COSTS, PKB_PROVINCES } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { RefreshCw, Info, Save, Printer, Copy, Check as CheckIcon, ChevronDown } from './Icons';
import PKBResultModal from './PKBResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
   onContextUpdate: (ctx: string) => void;
}

// Helper for currency input display
const formatNumberInput = (value: number) => {
   if (value === 0) return '';
   return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorPKB: React.FC<Props> = ({ onContextUpdate }) => {
   const inputId = useId();
   const [njkb, setNjkb] = useState(200000000);
   const [displayNjkb, setDisplayNjkb] = useState(formatNumberInput(200000000));
   const [vehicleType, setVehicleType] = useState<'MOTOR' | 'MOBIL'>('MOBIL');
   const [progressiveIdx, setProgressiveIdx] = useState(1); // 1st Vehicle
   const [provinceId, setProvinceId] = useState('DKI');

   const [isSaved, setIsSaved] = useState(false);
   const [isCopied, setIsCopied] = useState(false);
   const [isModalOpen, setIsModalOpen] = useState(false);

   // Logic
   const province = PKB_PROVINCES.find(p => p.id === provinceId) || PKB_PROVINCES[0];
   const progressiveRate = province.rates[Math.min(progressiveIdx - 1, 4)];
   const costs = vehicleType === 'MOBIL' ? PKB_COSTS.MOBIL : PKB_COSTS.MOTOR;

   const pkbPokok = njkb * progressiveRate;
   const swdkllj = costs.swdkllj;
   const adminStnk = costs.admin_stnk; // Tahunan

   const totalEstimate = pkbPokok + swdkllj + adminStnk;

   useEffect(() => {
      onContextUpdate(`
      Kalkulator: Pajak Kendaraan Bermotor (PKB)
      Wilayah: ${province.label}
      Jenis Kendaraan: ${vehicleType}
      Urutan Kepemilikan: Ke-${progressiveIdx}
      Tarif Efektif: ${parseFloat((progressiveRate * 100).toFixed(2))}% (${province.legal})
      Nilai Jual (NJKB): ${formatCurrency(njkb)}
      
      Rincian Biaya:
      1. PKB Pokok: ${formatCurrency(pkbPokok)}
      2. SWDKLLJ (Asuransi): ${formatCurrency(swdkllj)}
      3. Admin STNK (Tahunan): ${formatCurrency(adminStnk)}
      
      Total Estimasi Pajak Tahunan: ${formatCurrency(totalEstimate)}
    `);
   }, [njkb, vehicleType, progressiveIdx, provinceId, pkbPokok, swdkllj, adminStnk, totalEstimate, progressiveRate, province, onContextUpdate]);

   useEffect(() => { if (isSaved) setIsSaved(false); }, [njkb, vehicleType, progressiveIdx, provinceId]);

   const handleReset = () => {
      setNjkb(0);
      setDisplayNjkb('');
      setVehicleType('MOBIL');
      setProgressiveIdx(1);
      setProvinceId('DKI');
      setIsSaved(false);
   };

   const handleNumberChange = (val: string) => {
      const cleanVal = val.replace(/[^0-9]/g, '');
      const numVal = cleanVal ? parseInt(cleanVal) : 0;
      setNjkb(numVal);
      setDisplayNjkb(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
   };

   const handleSave = () => {
      const details = `
Provinsi: ${province.label}
Kendaraan: ${vehicleType} - Kepemilikan Ke-${progressiveIdx}
NJKB: ${formatCurrency(njkb)}
Tarif Progresif: ${parseFloat((progressiveRate * 100).toFixed(2))}%
Dasar Hukum: ${province.legal}
--------------------------------
PKB Pokok: ${formatCurrency(pkbPokok)}
SWDKLLJ: ${formatCurrency(swdkllj)}
Admin STNK: ${formatCurrency(adminStnk)}
Total: ${formatCurrency(totalEstimate)}
    `.trim();

      saveHistoryItem({
         type: TaxType.PKB,
         title: 'Pajak Kendaraan (PKB)',
         summary: `${vehicleType} Ke-${progressiveIdx} (${province.label})`,
         resultAmount: totalEstimate,
         details: details
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
   };

   const handleCopyResult = () => {
      const text = `
Estimasi Pajak Kendaraan (STNK Tahunan)
------------------
Wilayah: ${province.label}
Jenis: ${vehicleType} (Ke-${progressiveIdx})
NJKB: ${formatCurrency(njkb)}

PKB Pokok: ${formatCurrency(pkbPokok)}
SWDKLLJ: ${formatCurrency(swdkllj)}
Admin STNK: ${formatCurrency(adminStnk)}

Total: ${formatCurrency(totalEstimate)}
    `.trim();

      navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
   };

   const formattedProgressiveRate = parseFloat((progressiveRate * 100).toFixed(2)).toLocaleString('id-ID');

   return (
      <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
         <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
            <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
               <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
                  <header className="mb-6 flex items-start justify-between gap-4">
                     <div className="min-w-0">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Pajak kendaraan bermotor</p>
                        <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Data kendaraan</h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Perkirakan biaya pengesahan STNK tahunan berdasarkan NJKB, wilayah, dan urutan kepemilikan.</p>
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
                        <label htmlFor={`${inputId}-province`} className="mb-2 block text-sm font-semibold text-slate-700">Wilayah / provinsi</label>
                        <div className="relative">
                           <select
                              id={`${inputId}-province`}
                              value={provinceId}
                              onChange={(e) => setProvinceId(e.target.value)}
                              className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                           >
                              {PKB_PROVINCES.map((item) => (
                                 <option key={item.id} value={item.id}>{item.label}</option>
                              ))}
                           </select>
                           <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                        </div>
                        <p className="mt-2 text-xs leading-5 text-slate-500">Tarif mengacu pada {province.legal}.</p>
                     </div>

                     <fieldset className="space-y-2 border-0 p-0">
                        <legend className="text-sm font-semibold text-slate-800">Jenis kendaraan</legend>
                        <div role="group" aria-label="Jenis kendaraan" className="flex min-h-12 rounded-2xl border border-slate-200 bg-slate-50/80 p-1">
                           {(['MOTOR', 'MOBIL'] as const).map((type) => {
                              const selected = vehicleType === type;

                              return (
                                 <button
                                    key={type}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setVehicleType(type)}
                                    className={`flex min-h-10 flex-1 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                                       selected
                                          ? 'bg-white text-blue-800 shadow-[0_3px_10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
                                          : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                                    }`}
                                 >
                                    {type === 'MOTOR' ? 'Motor' : 'Mobil'}
                                 </button>
                              );
                           })}
                        </div>
                     </fieldset>

                     <div>
                        <label htmlFor={`${inputId}-njkb`} className="mb-2 block text-sm font-semibold text-slate-700">Nilai jual kendaraan bermotor (NJKB)</label>
                        <div className="relative group">
                           <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                           <input
                              id={`${inputId}-njkb`}
                              type="text"
                              inputMode="numeric"
                              value={displayNjkb}
                              onChange={(e) => handleNumberChange(e.target.value)}
                              className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                              placeholder="0"
                           />
                        </div>
                        <p className="mt-2 text-xs leading-5 text-slate-500">NJKB adalah nilai penetapan pemerintah, bukan harga pasar. Cek di STNK atau layanan Samsat.</p>
                     </div>

                     <fieldset className="space-y-2 border-0 p-0">
                        <legend className="text-sm font-semibold text-slate-800">Urutan kepemilikan dalam KK</legend>
                        <div role="group" aria-label="Urutan kepemilikan kendaraan" className="flex min-h-12 rounded-2xl border border-slate-200 bg-slate-50/80 p-1">
                           {PKB_PROGRESSIVE_RATES.map((rate) => {
                              const selected = progressiveIdx === rate.id;
                              const rateLabel = parseFloat((province.rates[Math.min(rate.id - 1, 4)] * 100).toFixed(2)).toLocaleString('id-ID');

                              return (
                                 <button
                                    key={rate.id}
                                    type="button"
                                    aria-label={`${rate.label}, tarif ${rateLabel}%`}
                                    aria-pressed={selected}
                                    onClick={() => setProgressiveIdx(rate.id)}
                                    className={`flex min-h-10 min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-1 text-[11px] font-semibold leading-tight transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:text-xs ${
                                       selected
                                          ? 'bg-white text-blue-800 shadow-[0_3px_10px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]'
                                          : 'text-slate-500 hover:bg-white/70 hover:text-slate-800'
                                    }`}
                                 >
                                    <span>{rate.label}</span>
                                    <span className="mt-0.5 tabular-nums">{rateLabel}%</span>
                                 </button>
                              );
                           })}
                        </div>
                        <p className="text-xs leading-5 text-slate-500">Tarif progresif saat kendaraan terdaftar dalam satu Kartu Keluarga (KK). Dasar hukum: {province.legal}.</p>
                     </fieldset>
                  </div>
               </section>

               <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
                  <section aria-labelledby={`${inputId}-result-heading`}>
                     <div className="flex items-start justify-between gap-3">
                        <div>
                           <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Hasil estimasi</p>
                           <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Biaya STNK tahunan</h3>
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

                     <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(totalEstimate)}</p>
                     <p className="mt-1 text-xs text-slate-500">Estimasi untuk pengesahan STNK tahunan.</p>

                     <div className="mt-5 rounded-2xl bg-white/80 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pembayaran</h4>
                        <dl className="space-y-3 text-sm">
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">PKB pokok · {formattedProgressiveRate}%</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(pkbPokok)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">SWDKLLJ</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(swdkllj)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3">
                              <dt className="text-slate-600">Administrasi STNK</dt>
                              <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(adminStnk)}</dd>
                           </div>
                           <div className="flex items-start justify-between gap-3 border-t border-slate-200 pt-3">
                              <dt className="font-semibold text-slate-800">Total pembayaran</dt>
                              <dd className="text-right font-bold tabular-nums text-slate-950">{formatCurrency(totalEstimate)}</dd>
                           </div>
                        </dl>
                     </div>

                     <div className="mt-4 flex items-start gap-2 rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-3 text-xs leading-5 text-blue-900">
                        <Info size={15} className="mt-0.5 shrink-0 text-blue-700" />
                        <p>Tidak termasuk biaya penggantian pelat dan penerbitan STNK untuk pengesahan lima tahunan.</p>
                     </div>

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
                        Metode Perhitungan PKB ({province.label})
                     </h5>
                     <p className="leading-relaxed mb-3">
                        Pajak Kendaraan Bermotor dihitung berdasarkan Peraturan Daerah masing-masing provinsi.
                     </p>
                     <ol className="list-decimal list-inside space-y-1 font-medium">
                        <li><strong>NJKB</strong> x Tarif Progresif ({vehicleType} Ke-{progressiveIdx}: <strong>{parseFloat((progressiveRate * 100).toFixed(2))}%</strong>).</li>
                        <li>Ditambah <strong>SWDKLLJ</strong> (Jasa Raharja).</li>
                        <li>Ditambah <strong>Biaya Admin STNK</strong> tahunan.</li>
                     </ol>
                     <div className="mt-3 text-xs text-slate-500 bg-white p-3 rounded-lg border border-slate-200/60 italic">
                        Acuan Hukum: {province.legal}
                     </div>
                  </div>

                  {/* Step 1: PKB Pokok */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">1. Hitung PKB Pokok</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>Nilai Jual (NJKB)</span>
                           <span className="font-bold text-slate-700">{formatCurrency(njkb)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Tarif Progresif ({province.label} - Ke {progressiveIdx})</span>
                           <span className="font-bold text-slate-700">x {parseFloat((progressiveRate * 100).toFixed(2))}%</span>
                        </div>
                        <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200/60 pt-2 mt-1">
                           <span>PKB Pokok</span>
                           <span>{formatCurrency(pkbPokok)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 2: SWDKLLJ & Admin */}
                  <div className="relative pl-6 border-l-2 border-slate-200">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">2. Biaya Tambahan</h5>
                     <div className="bg-slate-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-slate-200/60">
                        <div className="flex justify-between items-center">
                           <span>SWDKLLJ ({vehicleType})</span>
                           <span className="font-bold text-slate-700">{formatCurrency(swdkllj)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Biaya Admin STNK (Tahunan)</span>
                           <span className="font-bold text-slate-700">{formatCurrency(adminStnk)}</span>
                        </div>
                     </div>
                  </div>

                  {/* Step 3: Total */}
                  <div className="relative pl-6 border-l-2 border-slate-200 pt-2">
                     <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-slate-300 border-2 border-white"></div>
                     <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">3. Total Pembayaran</h5>
                     <div className="bg-blue-50 p-5 rounded-xl font-medium flex flex-col gap-2 border border-blue-100">
                        <div className="flex justify-between items-center">
                           <span>PKB Pokok</span>
                           <span className="font-bold text-slate-700">{formatCurrency(pkbPokok)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span>Total Biaya Tambahan</span>
                           <span className="font-bold text-slate-700">+ {formatCurrency(swdkllj + adminStnk)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-blue-200 pt-3 mt-1">
                           <span className="text-blue-800 font-bold">Total Estimasi Pajak</span>
                           <span className="font-black text-blue-700 text-lg">{formatCurrency(totalEstimate)}</span>
                        </div>
                     </div>
                  </div>

         </CalculationDetails>
         <PKBResultModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            data={{
               njkb,
               vehicleType,
               progressiveIdx,
               provinceLabel: province.label,
               provinceLegal: province.legal,
               progressiveRate,
               pkbPokok,
               swdkllj,
               adminStnk,
               totalEstimate
            }}
         />
      </div>
   );
};

export default CalculatorPKB;
