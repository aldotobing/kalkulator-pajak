import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { Calculator } from './Icons';

interface BeaCukaiResultData {
    categoryLabel: string;
    fob: number;
    insurance: number;
    freight: number;
    cifUSD: number;
    kurs: number;
    cifIDR: number;
    isBelowThreshold: boolean;
    beaMasukRate: number;
    beaMasuk: number;
    ppn: number;
    pphRate: number;
    pph: number;
    totalPajak: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: BeaCukaiResultData;
}

const BeaCukaiResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    const formatUSD = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Laporan Bea Masuk & Pajak Impor"
            subtitle={<>Perhitungan Pajak Impor Barang Kiriman</>}
        >
            {/* Main Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-8 print:mb-6">
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Data Barang Impor
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Jenis Barang</span>
                        <span className="font-bold text-slate-900 text-right">{data.categoryLabel}</span>

                        <span className="text-slate-500 print:text-slate-600">Nilai Barang (FOB)</span>
                        <span className="font-bold text-slate-900 text-right">{formatUSD(data.fob)}</span>

                        <span className="text-slate-500 print:text-slate-600">Asuransi + Ongkir</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatUSD(data.insurance + data.freight)}
                        </span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Total CIF (USD)</span>
                        <span className="font-bold text-blue-600 text-right print:text-slate-900">
                            {formatUSD(data.cifUSD)}
                        </span>
                    </div>
                </div>

                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Nilai Pabean
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Kurs Pajak</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.kurs)} / USD
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Status De Minimis</span>
                        <span
                            className={`font-bold text-right ${data.isBelowThreshold ? 'text-emerald-600' : 'text-slate-900'}`}
                        >
                            {data.isBelowThreshold ? '< USD 3 (Bebas BM)' : '> USD 3 (Kena Pajak)'}
                        </span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Nilai Pabean (IDR)</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.cifIDR)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Calculation Result Box */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mb-8 print:bg-transparent print:border-none print:p-0 print:mb-6">
                {/* Screen Header */}
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Calculator aria-hidden="true" size={16} className="text-blue-600" />
                    Rincian Tagihan Pajak
                </h3>

                <div className="space-y-4 print:space-y-2">
                    {/* Bea Masuk */}
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                Bea Masuk{' '}
                                <span className="text-slate-400 font-normal ml-1">
                                    ({(data.beaMasukRate * 100).toFixed(1)}%)
                                </span>
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                Import Duty
                            </p>
                        </div>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(data.beaMasuk)}</p>
                    </div>

                    {/* PPN */}
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                PPN Impor <span className="text-slate-400 font-normal ml-1">(11%)</span>
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                Value Added Tax
                            </p>
                        </div>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(data.ppn)}</p>
                    </div>

                    {/* PPh */}
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                PPh Impor{' '}
                                <span className="text-slate-400 font-normal ml-1">
                                    ({(data.pphRate * 100).toFixed(1)}%)
                                </span>
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                Income Tax Article 22
                            </p>
                        </div>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(data.pph)}</p>
                    </div>

                    {/* Total */}
                    <div className="p-3 bg-white rounded-lg border border-slate-100 print:border-none print:shadow-none print:p-0 print:flex print:justify-between print:items-end print:mt-4 print:border-t print:border-slate-200 print:pt-2">
                        <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-900 print:text-sm print:mb-0">
                            Total Tagihan Pajak
                        </p>
                        <p className="text-xl font-bold text-emerald-600 print:text-lg print:text-slate-900">
                            {formatCurrency(data.totalPajak)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>Perhitungan berdasarkan PMK 199/2019 dan PMK 96/2023.</li>
                    <li>Bea Masuk dibulatkan ke atas dalam ribuan Rupiah penuh.</li>
                    <li>Nilai Pabean = (FOB + Asuransi + Ongkir) x Kurs Pajak.</li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default BeaCukaiResultModal;
