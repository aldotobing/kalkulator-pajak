import React from 'react';
import ReportModal from './ReportModal';
import { PPh21State, PPh21Result, PPh21Method } from '../types';
import { formatCurrency } from '../services/taxLogic';
import { Calculator } from './Icons';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    result: PPh21Result;
    formState: PPh21State;
}

const TaxResultModal: React.FC<Props> = ({ isOpen, onClose, result, formState }) => {
    if (!isOpen) return null;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Laporan Perhitungan PPh 21"
            subtitle={
                <>
                    Metode:{' '}
                    {formState.method === PPh21Method.GROSS
                        ? 'Gross (Potong Gaji)'
                        : 'Gross Up (Ditanggung Kantor)'}
                </>
            }
        >
            {/* Employee Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-8 print:mb-6">
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Data Penghasilan
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Gaji Pokok</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(formState.grossSalary)}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Tunjangan</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(formState.allowance)}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">THR / Bonus</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(formState.thrBonus)}
                        </span>

                        {result.insuranceAmount > 0 && (
                            <>
                                <span className="text-slate-500 print:text-slate-600">Premi JKK/JKM</span>
                                <span className="font-bold text-slate-900 text-right">
                                    {formatCurrency(result.insuranceAmount)}
                                </span>
                            </>
                        )}

                        {formState.method === PPh21Method.GROSS_UP && (
                            <>
                                <span className="text-emerald-600 font-medium print:text-slate-600">
                                    Tunjangan Pajak
                                </span>
                                <span className="font-bold text-emerald-600 text-right print:text-slate-900">
                                    {formatCurrency(result.taxAllowance)}
                                </span>
                            </>
                        )}

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Bruto Sebulan</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(result.grossForTax)}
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
                            {formState.maritalStatus}/{formState.children}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">NPWP</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formState.hasNPWP ? 'Ada' : 'Tidak Ada'}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Kategori TER</span>
                        <span className="font-bold text-blue-600 text-right print:text-slate-900">
                            TER {result.terCategory}
                        </span>

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="text-slate-500 print:text-slate-600">Biaya Jabatan</span>
                        <span className="font-medium text-red-500 text-right print:text-slate-900">
                            ({formatCurrency(result.biayaJabatan)})
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Iuran Pensiun</span>
                        <span className="font-medium text-red-500 text-right print:text-slate-900">
                            ({formatCurrency(result.pensionDeduction * 12)})
                        </span>

                        {formState.zakat > 0 && (
                            <>
                                <span className="text-slate-500 print:text-slate-600">Zakat/Sumbangan</span>
                                <span className="font-medium text-red-500 text-right print:text-slate-900">
                                    ({formatCurrency(formState.zakat * 12)})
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
                    Rincian Pajak (Metode {formState.method === PPh21Method.GROSS ? 'Gross' : 'Gross Up'})
                </h3>

                <div className="space-y-4 print:space-y-2">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                Pajak Bulan Ini (Jan-Nov)
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                Tarif Efektif {(result.terRate! * 100).toFixed(2)}%
                            </p>
                        </div>
                        <p className="text-xl font-bold text-slate-900 print:text-lg">
                            {formatCurrency(result.monthlyTax)}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:gap-y-2 print:block">
                        <div className="p-3 bg-white rounded-lg border border-slate-100 print:border-none print:shadow-none print:p-0 print:flex print:justify-between print:items-end print:mb-2">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                Estimasi Pajak Setahun
                            </p>
                            <p className="text-lg font-bold text-slate-900 print:text-sm">
                                {formatCurrency(result.annualTax)}
                            </p>
                        </div>
                        <div className="p-3 bg-white rounded-lg border border-slate-100 print:border-none print:shadow-none print:p-0 print:flex print:justify-between print:items-end">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                Pajak Desember (Sisa)
                            </p>
                            <p className="text-lg font-bold text-slate-900 print:text-sm">
                                {formatCurrency(result.taxDecember)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>
                        Perhitungan ini menggunakan skema Tarif Efektif Rata-Rata (TER) sesuai PP 58/2023
                        untuk masa pajak Januari s.d. November.
                    </li>
                    <li>Masa pajak Desember dihitung ulang menggunakan tarif Pasal 17 UU HPP.</li>
                    <li>
                        Hasil ini adalah simulasi dan estimasi. Silakan konsultasikan dengan konsultan pajak
                        atau AR untuk kepastian hukum.
                    </li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default TaxResultModal;
