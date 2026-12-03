import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { Calculator } from './Icons';

interface BPHTBResultData {
    price: number;
    region: string;
    npoptkp: number;
    pphAmount: number;
    sellerReceived: number;
    bphtbAmount: number;
    includeLegalFees: boolean;
    notaryFee: number;
    pnbpFee: number;
    totalLegalFees: number;
    buyerCost: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: BPHTBResultData;
}

const BPHTBResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Laporan Pajak Jual Beli Rumah"
            subtitle={<>Perhitungan BPHTB & PPh Jual Beli</>}
        >
            {/* Main Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-8 print:mb-6">
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Data Transaksi
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Harga Transaksi</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.price)}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Wilayah</span>
                        <span className="font-bold text-slate-900 text-right">{data.region}</span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">NPOPTKP</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.npoptkp)}
                        </span>
                    </div>
                </div>

                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Ringkasan Biaya
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Pajak Penjual (PPh)</span>
                        <span className="font-bold text-emerald-600 text-right print:text-slate-900">
                            {formatCurrency(data.pphAmount)}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Pajak Pembeli (BPHTB)</span>
                        <span className="font-bold text-blue-600 text-right print:text-slate-900">
                            {formatCurrency(data.bphtbAmount)}
                        </span>

                        {data.includeLegalFees && (
                            <>
                                <span className="text-slate-500 print:text-slate-600">Biaya Legal</span>
                                <span className="font-bold text-orange-500 text-right print:text-slate-900">
                                    {formatCurrency(data.totalLegalFees)}
                                </span>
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
                    Detail Perhitungan
                </h3>

                <div className="space-y-6 print:space-y-4">
                    {/* Penjual Section */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 print:text-slate-600">
                            Pihak Penjual
                        </h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                        PPh Final (2.5%)
                                    </p>
                                    <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                        Pajak Penghasilan
                                    </p>
                                </div>
                                <p className="text-lg font-bold text-slate-900">
                                    {formatCurrency(data.pphAmount)}
                                </p>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                        Diterima Bersih
                                    </p>
                                    <p className="text-xs text-emerald-600 font-medium print:text-slate-500">
                                        Net Proceeds
                                    </p>
                                </div>
                                <p className="text-lg font-bold text-emerald-600 print:text-slate-900">
                                    {formatCurrency(data.sellerReceived)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Pembeli Section */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2 print:text-slate-600">
                            Pihak Pembeli
                        </h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                        BPHTB (5%)
                                    </p>
                                    <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                        Bea Perolehan Hak
                                    </p>
                                </div>
                                <p className="text-lg font-bold text-slate-900">
                                    {formatCurrency(data.bphtbAmount)}
                                </p>
                            </div>

                            {data.includeLegalFees && (
                                <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                            Biaya Legal & Admin
                                        </p>
                                        <p className="text-xs text-orange-500 font-medium print:text-slate-500">
                                            Notaris & PNBP
                                        </p>
                                    </div>
                                    <p className="text-lg font-bold text-slate-900">
                                        {formatCurrency(data.totalLegalFees)}
                                    </p>
                                </div>
                            )}

                            <div className="p-3 bg-white rounded-lg border border-slate-100 print:border-none print:shadow-none print:p-0 print:flex print:justify-between print:items-end print:mt-2 print:border-t print:border-slate-200 print:pt-2">
                                <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-900 print:text-sm print:mb-0">
                                    Total Biaya Pembelian
                                </p>
                                <p className="text-xl font-bold text-slate-900 print:text-lg">
                                    {formatCurrency(data.buyerCost)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>PPh Final (2.5%) ditanggung oleh Penjual.</li>
                    <li>BPHTB (5%) ditanggung oleh Pembeli setelah dikurangi NPOPTKP.</li>
                    <li>Biaya Notaris/PPAT dan PNBP adalah estimasi dan dapat bervariasi.</li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default BPHTBResultModal;
