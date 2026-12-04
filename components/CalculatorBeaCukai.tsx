
import React, { useId, useState, useEffect } from 'react';
import { BC_THRESHOLD_USD, BC_PPN_RATE, BC_GOODS_CATEGORY } from '../constants';
import { formatCurrency } from '../services/taxLogic';
import { saveHistoryItem } from '../services/historyService';
import { TaxType } from '../types';
import { Ship, ChevronDown, RefreshCw, Info, Save, Check, Printer } from './Icons';
import BeaCukaiResultModal from './BeaCukaiResultModal';
import CalculationDetails from './CalculationDetails';

interface Props {
  onContextUpdate: (ctx: string) => void;
}

const BC_OPTION_LABELS: Record<string, string> = {
  GENERAL: 'Umum',
  BAGS: 'Tas',
  SHOES: 'Sepatu',
  TEXTILE: 'Tekstil / pakaian'
};

// Helper for USD/IDR input display
const formatNumberInput = (value: number) => {
  if (value === 0) return '';
  return new Intl.NumberFormat('id-ID').format(value);
};

const CalculatorBeaCukai: React.FC<Props> = ({ onContextUpdate }) => {
  const inputId = useId();
  const [fob, setFob] = useState(50); // Goods Price in USD
  const [insurance, setInsurance] = useState(1); // USD
  const [freight, setFreight] = useState(10); // USD
  const [kurs, setKurs] = useState(16000); // IDR per USD

  const [displayFob, setDisplayFob] = useState(formatNumberInput(50));
  const [displayInsurance, setDisplayInsurance] = useState(formatNumberInput(1));
  const [displayFreight, setDisplayFreight] = useState(formatNumberInput(10));
  const [displayKurs, setDisplayKurs] = useState(formatNumberInput(16000));

  const [goodsType, setGoodsType] = useState<string>('GENERAL');
  const [isSaved, setIsSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Logic based on PMK 199/2019 & PMK 96/2023
  const category = BC_GOODS_CATEGORY.find(c => c.id === goodsType) || BC_GOODS_CATEGORY[0];

  const cifUSD = fob + insurance + freight;
  const cifIDR = cifUSD * kurs;

  // 1. Determine Import Duty (Bea Masuk)
  let beaMasukRate = 0;
  let pphRate = 0;
  const isBelowThreshold = fob <= BC_THRESHOLD_USD;

  if (isBelowThreshold) {
    // De Minimis: Free BM, No PPh, Only PPN
    beaMasukRate = 0;
    pphRate = 0;
  } else {
    // > $3
    beaMasukRate = category.bm;
    pphRate = category.pph;
  }

  // Rounding Rule: Bea Masuk is rounded UP to nearest thousands
  const rawBeaMasuk = cifIDR * beaMasukRate;
  const beaMasuk = Math.ceil(rawBeaMasuk / 1000) * 1000;

  // 2. Import Value (Nilai Impor) for Tax Base
  const nilaiImpor = cifIDR + beaMasuk;

  // 3. PPN & PPh
  // PPN and PPh usually rounded standardly, but often rounded down in tax apps. Keeping standard Math.round or floor for safe estimate.
  const ppn = Math.round(nilaiImpor * BC_PPN_RATE);
  const pph = Math.round(nilaiImpor * pphRate);

  const totalPajak = beaMasuk + ppn + pph;
  const formattedPPNRate = (BC_PPN_RATE * 100).toLocaleString('id-ID');

  useEffect(() => {
    onContextUpdate(`
      Kalkulator: Bea Masuk & Pajak Impor (Bea Cukai)
      Jenis Barang: ${category.label}
      Nilai Barang (FOB): USD ${formatNumberInput(fob)}
      Total CIF (Cost, Ins, Freight): USD ${formatNumberInput(cifUSD)}
      Kurs Pajak: Rp ${formatNumberInput(kurs)}
      Nilai Pabean (CIF IDR): ${formatCurrency(cifIDR)}
      
      Ambang Batas USD 3: ${isBelowThreshold ? 'Dibawah (Bebas BM)' : 'Diatas (Kena BM)'}
      
      Rincian Pajak:
      1. Bea Masuk (${(beaMasukRate * 100).toFixed(1)}%): ${formatCurrency(beaMasuk)}
      2. PPN (${(BC_PPN_RATE * 100).toFixed(0)}%): ${formatCurrency(ppn)}
      3. PPh Impor (${(pphRate * 100).toFixed(1)}%): ${formatCurrency(pph)}
      
      Total Tagihan Pajak: ${formatCurrency(totalPajak)}
    `);
  }, [fob, insurance, freight, kurs, goodsType, cifUSD, cifIDR, beaMasuk, ppn, pph, totalPajak, isBelowThreshold, category, onContextUpdate]);

  useEffect(() => { if (isSaved) setIsSaved(false); }, [fob, insurance, freight, kurs, goodsType]);

  const handleReset = () => {
    setFob(0); setDisplayFob('');
    setInsurance(0); setDisplayInsurance('');
    setFreight(0); setDisplayFreight('');
    setKurs(0); setDisplayKurs('');
    setGoodsType('GENERAL');
    setIsSaved(false);
  };

  const handleInputChange = (setter: (v: number) => void, displaySetter: (v: string) => void, val: string) => {
    const cleanVal = val.replace(/[^0-9]/g, '');
    const numVal = cleanVal ? parseInt(cleanVal) : 0;
    setter(numVal);
    displaySetter(cleanVal ? new Intl.NumberFormat('id-ID').format(numVal) : '');
  };

  const handleSave = () => {
    const details = `
Jenis: ${category.label}
FOB: USD ${displayFob} | CIF: USD ${formatNumberInput(cifUSD)}
Kurs: ${formatCurrency(kurs)}
Status: ${isBelowThreshold ? 'De Minimis (<$3)' : 'Non-De Minimis (>$3)'}
--------------------------------
Bea Masuk: ${formatCurrency(beaMasuk)}
PPN (11%): ${formatCurrency(ppn)}
PPh Impor: ${formatCurrency(pph)}
Total Pajak: ${formatCurrency(totalPajak)}
    `.trim();

    saveHistoryItem({
      type: TaxType.BEA_CUKAI,
      title: 'Bea Masuk & Impor',
      summary: `${category.label} - USD ${displayFob}`,
      resultAmount: totalPajak,
      details: details
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
      <div className="overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_16px_44px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)] ring-1 ring-white/70">
        <div className="grid items-start lg:items-stretch lg:grid-cols-[minmax(0,1.08fr)_minmax(20rem,0.92fr)]">
          <section aria-labelledby={`${inputId}-heading`} className="p-5 sm:p-7 lg:col-start-1 lg:row-start-1">
            <header className="mb-6 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">
                  <Ship size={14} />
                  Impor barang kiriman
                </p>
                <h2 id={`${inputId}-heading`} className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Hitung bea masuk & pajak</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Perkirakan pungutan impor dari nilai barang, ongkir, asuransi, dan kurs pajak.</p>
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
                <label htmlFor={`${inputId}-category`} className="mb-2 block text-sm font-semibold text-slate-700">Kategori barang kiriman</label>
                <div className="relative">
                  <select
                    id={`${inputId}-category`}
                    value={goodsType}
                    onChange={(e) => setGoodsType(e.target.value)}
                    className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-11 text-sm font-semibold text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                  >
                    {BC_GOODS_CATEGORY.map((item) => (
                      <option key={item.id} value={item.id}>{BC_OPTION_LABELS[item.id] ?? item.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={17} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {category.label} · {goodsType === 'GENERAL' ? 'Tarif umum.' : 'Tarif MFN khusus untuk kategori ini.'}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50/80 p-4 sm:p-5">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-900">Nilai pabean (CIF)</h3>
                  <p className="mt-1 text-xs text-slate-500">FOB + ongkir + asuransi, dalam USD.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="min-w-0">
                    <label htmlFor={`${inputId}-fob`} className="mb-2 block text-xs font-semibold text-slate-600">Harga barang · FOB</label>
                    <div className="relative group">
                      <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">USD</span>
                      <input
                        id={`${inputId}-fob`}
                        type="text"
                        inputMode="numeric"
                        value={displayFob}
                        onChange={(e) => handleInputChange(setFob, setDisplayFob, e.target.value)}
                        className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white pl-10 pr-2 text-sm font-semibold tabular-nums text-slate-900 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor={`${inputId}-freight`} className="mb-2 block text-xs font-semibold text-slate-600">Ongkir</label>
                    <div className="relative group">
                      <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">USD</span>
                      <input
                        id={`${inputId}-freight`}
                        type="text"
                        inputMode="numeric"
                        value={displayFreight}
                        onChange={(e) => handleInputChange(setFreight, setDisplayFreight, e.target.value)}
                        className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white pl-10 pr-2 text-sm font-semibold tabular-nums text-slate-900 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                      />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor={`${inputId}-insurance`} className="mb-2 block text-xs font-semibold text-slate-600">Asuransi</label>
                    <div className="relative group">
                      <span aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">USD</span>
                      <input
                        id={`${inputId}-insurance`}
                        type="text"
                        inputMode="numeric"
                        value={displayInsurance}
                        onChange={(e) => handleInputChange(setInsurance, setDisplayInsurance, e.target.value)}
                        className="h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white pl-10 pr-2 text-sm font-semibold tabular-nums text-slate-900 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
                  <span className="text-xs font-semibold text-slate-600">Total CIF</span>
                  <span className="text-sm font-bold tabular-nums text-blue-800">USD {formatNumberInput(cifUSD)}</span>
                </div>
              </div>

              <div>
                <label htmlFor={`${inputId}-kurs`} className="mb-2 block text-sm font-semibold text-slate-700">Kurs pajak <span className="font-normal text-slate-500">/ USD</span></label>
                <div className="relative group">
                  <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 transition-colors group-focus-within:text-blue-600">Rp</span>
                  <input
                    id={`${inputId}-kurs`}
                    type="text"
                    inputMode="numeric"
                    value={displayKurs}
                    onChange={(e) => handleInputChange(setKurs, setDisplayKurs, e.target.value)}
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-base font-semibold tabular-nums text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                    placeholder="16.000"
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">Gunakan kurs pajak yang berlaku untuk periode impor.</p>
              </div>
            </div>
          </section>

          <aside className="border-t border-slate-200/80 bg-slate-50/65 p-5 sm:p-7 lg:col-start-2 lg:row-start-1 lg:border-l lg:border-t-0">
            <section aria-labelledby={`${inputId}-result-heading`}>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Estimasi pungutan</p>
                <h3 id={`${inputId}-result-heading`} className="mt-1 text-lg font-bold tracking-tight text-slate-900">Total pajak impor</h3>
              </div>

              <p className="mt-4 break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-4xl">{formatCurrency(totalPajak)}</p>
              <p className="mt-1 text-xs text-slate-500">Bea Masuk, PPN impor, dan PPh impor.</p>

              <p className={`mt-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-xs leading-5 ${isBelowThreshold ? 'border border-emerald-200 bg-emerald-50 text-emerald-900' : 'border border-amber-200 bg-amber-50 text-amber-900'}`}>
                <Info size={15} className="mt-0.5 shrink-0" />
                {isBelowThreshold
                  ? `FOB ≤ USD ${BC_THRESHOLD_USD} · bebas Bea Masuk dan PPh impor; PPN tetap dihitung.`
                  : `FOB > USD ${BC_THRESHOLD_USD} · tarif Bea Masuk dan PPh mengikuti kategori.`}
              </p>

              <div className="mt-5 rounded-2xl bg-white/80 p-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-800">Rincian pungutan</h4>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">Bea Masuk · {(beaMasukRate * 100).toFixed(1)}%</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(beaMasuk)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">PPN impor · {formattedPPNRate}%</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(ppn)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-slate-600">PPh impor · {(pphRate * 100).toFixed(1)}%</dt>
                    <dd className="text-right font-semibold tabular-nums text-slate-800">{formatCurrency(pph)}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 rounded-2xl bg-white/80 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Nilai pabean · CIF</p>
                    <p className="mt-1 text-xs text-slate-500">USD {formatNumberInput(cifUSD)} × kurs Rp {formatNumberInput(kurs)}</p>
                  </div>
                  <p className="text-right text-sm font-bold tabular-nums text-slate-900">{formatCurrency(cifIDR)}</p>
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
            Perhitungan ini didasarkan pada Peraturan Menteri Keuangan <strong>PMK 199/PMK.010/2019</strong> dan <strong>PMK 96/2023</strong> tentang Ketentuan Kepabeanan, Cukai, dan Pajak atas Impor Barang Kiriman.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Ketentuan Umum (De Minimis)</h5>
              <ul className="space-y-2 list-disc list-inside marker:text-blue-500">
                <li>Jika Harga Barang (FOB) <strong>≤ USD 3.00</strong>: Bebas Bea Masuk, hanya bayar PPN 11%.</li>
                <li>Jika Harga Barang (FOB) <strong>&gt; USD 3.00</strong>: Dikenakan Bea Masuk (7.5%) dan PPN (11%).</li>
                <li>Barang Umum tidak dikenakan PPh (Pajak Penghasilan).</li>
              </ul>
            </div>
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60">
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Barang Khusus (MFN)</h5>
              <p className="mb-2">Untuk Tas, Sepatu, dan Tekstil, aturan De Minimis USD 3 tidak berlaku penuh. Tarif Bea Masuk lebih tinggi:</p>
              <ul className="space-y-1 text-xs font-bold text-slate-700">
                <li>Tas: BM 15-20% + PPN 11% + PPh 7.5-10%</li>
                <li>Sepatu: BM 25-30% + PPN 11% + PPh 10%</li>
                <li>Tekstil: BM 15-25% + PPN 11% + PPh 2.5-7.5%</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-1 pt-2">
            <span className="text-slate-400 text-xs uppercase font-bold">Rumus Nilai Pabean</span>
            <span className="font-bold text-blue-700 text-lg">
              (FOB + Asuransi + Ongkir) × Kurs Pajak
            </span>
            <p className="text-[10px] text-slate-400 italic">
              *Bea Masuk dibulatkan ke atas dalam ribuan Rupiah penuh.
            </p>
          </div>
        </div>
      </CalculationDetails>

      <BeaCukaiResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={{
          categoryLabel: category.label,
          fob,
          insurance,
          freight,
          cifUSD,
          kurs,
          cifIDR,
          isBelowThreshold,
          beaMasukRate,
          beaMasuk,
          ppn,
          pphRate,
          pph,
          totalPajak
        }}
      />
    </div>
  );
};

export default CalculatorBeaCukai;
