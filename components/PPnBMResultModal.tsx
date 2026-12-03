import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { Calculator } from './Icons';

interface PPnBMResultData {
    amount: number;
    categoryLabel: string;
    ppnbmRate: number;
    ppnbmAmount: number;
    includePPN: boolean;
    ppnAmount: number;
    totalAmount: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: PPnBMResultData;
}

const PPnBMResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Laporan PPnBM"
            subtitle={<>Pajak Penjualan atas Barang Mewah</>}
        >
            {/* Main Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-8 print:mb-6">
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Data Barang
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Kategori Barang</span>
                        <span className="font-bold text-slate-900 text-right">{data.categoryLabel}</span>

                        <span className="text-slate-500 print:text-slate-600">Harga Barang</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.amount)}
                        </span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Dasar Pengenaan Pajak</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.amount)}
                        </span>
                    </div>
                </div>

                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Tarif Pajak
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Tarif PPnBM</span>
                        <span className="font-bold text-blue-600 text-right print:text-slate-900">
                            {(data.ppnbmRate * 100).toFixed(0)}%
                        </span>

                        {data.includePPN && (
                            <>
                                <span className="text-slate-500 print:text-slate-600">Tarif PPN</span>
                                <span className="font-bold text-slate-900 text-right">11%</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Calculation Result Box */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mb-8 print:bg-transparent print:border-none print:p-0 print:mb-6">
                {/* Screen Header */}
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Calculator aria-hidden="true" size={16} className="text-blue-600" />
                    Rincian Pajak & Total
                </h3>

                <div className="space-y-4 print:space-y-2">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                Nominal PPnBM
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                Pajak Barang Mewah
                            </p>
                        </div>
                        <p className="text-xl font-bold text-slate-900 print:text-lg">
                            {formatCurrency(data.ppnbmAmount)}
                        </p>
                    </div>

                    {data.includePPN && (
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                    Nominal PPN
                                </p>
                                <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                    Pajak Pertambahan Nilai
                                </p>
                            </div>
                            <p className="text-xl font-bold text-slate-900 print:text-lg">
                                {formatCurrency(data.ppnAmount)}
                            </p>
                        </div>
                    )}

                    <div className="p-3 bg-white rounded-lg border border-slate-100 print:border-none print:shadow-none print:p-0 print:flex print:justify-between print:items-end">
                        <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                            Total Harga Jual
                        </p>
                        <p className="text-lg font-bold text-emerald-600 print:text-sm print:text-slate-900">
                            {formatCurrency(data.totalAmount)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>PPnBM dikenakan hanya satu kali pada saat penyerahan oleh pabrikan atau impor.</li>
                    <li>PPN (11%) dikenakan pada setiap mata rantai distribusi.</li>
                    <li>Perhitungan ini mengasumsikan Harga Barang adalah Dasar Pengenaan Pajak (DPP).</li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default PPnBMResultModal;
