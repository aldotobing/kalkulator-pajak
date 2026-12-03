import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { Calculator } from './Icons';

interface TaxLayer {
    layer: string;
    rate: number;
    amount: number;
}

interface FreelancerResultData {
    grossIncome: number;
    professionLabel: string;
    normaRate: number;
    netIncome: number;
    maritalStatus: string;
    children: number;
    ptkp: number;
    pkp: number;
    annualTax: number;
    taxLayers: TaxLayer[];
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: FreelancerResultData;
}

const FreelancerResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Laporan Pajak Freelancer"
            subtitle={<>Metode: Norma Penghitungan Penghasilan Neto (NPPN)</>}
        >
            {/* Main Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-8 print:mb-6">
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Data Penghasilan
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Profesi</span>
                        <span className="font-bold text-slate-900 text-right">{data.professionLabel}</span>

                        <span className="text-slate-500 print:text-slate-600">Omzet Bruto</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.grossIncome)}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Tarif Norma</span>
                        <span className="font-bold text-blue-600 text-right print:text-slate-900">
                            {data.normaRate * 100}%
                        </span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Penghasilan Neto</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.netIncome)}
                        </span>
                    </div>
                </div>

                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Status & Pengurang
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Status PTKP</span>
                        <span className="font-bold text-slate-900 text-right">
                            {data.maritalStatus}/{data.children}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Nilai PTKP</span>
                        <span className="font-medium text-red-500 text-right print:text-slate-900">
                            ({formatCurrency(data.ptkp)})
                        </span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">PKP</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(data.pkp)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Calculation Result Box */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mb-8 print:bg-transparent print:border-none print:p-0 print:mb-6">
                {/* Screen Header */}
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Calculator aria-hidden="true" size={16} className="text-blue-600" />
                    Rincian Pajak (Progresif)
                </h3>

                <div className="space-y-4 print:space-y-2">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                Total Pajak Terutang
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">Setahun</p>
                        </div>
                        <p className="text-xl font-bold text-slate-900 print:text-lg">
                            {formatCurrency(data.annualTax)}
                        </p>
                    </div>

                    {/* Tax Layers Breakdown */}
                    <div className="space-y-2 print:space-y-1 mt-4">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 print:text-slate-600">
                            Rincian Lapisan Tarif
                        </p>
                        {data.taxLayers.length > 0 ? (
                            data.taxLayers.map((layer, idx) => (
                                <div
                                    key={idx}
                                    className="flex justify-between items-center text-sm p-2 bg-white rounded border border-slate-100 print:border-none print:p-0"
                                >
                                    <span className="text-slate-600">
                                        Lapisan {idx + 1} ({layer.layer})
                                    </span>
                                    <span className="font-bold text-slate-900">
                                        {formatCurrency(layer.amount)}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="text-sm text-slate-500 italic">Tidak ada pajak terutang.</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>
                        Perhitungan ini menggunakan Norma Penghitungan Penghasilan Neto (NPPN) untuk Wajib
                        Pajak Orang Pribadi dengan peredaran bruto &lt; Rp 4,8 Miliar setahun.
                    </li>
                    <li>Tarif pajak menggunakan tarif progresif Pasal 17 UU HPP terbaru.</li>
                    <li>
                        Hasil ini adalah simulasi dan estimasi. Silakan konsultasikan dengan konsultan pajak
                        atau AR untuk kepastian hukum.
                    </li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default FreelancerResultModal;
