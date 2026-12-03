import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { Calculator } from './Icons';

interface PPh23ResultData {
    amount: number;
    subType: string;
    hasNPWP: boolean;
    taxRate: number;
    taxAmount: number;
    netReceived: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: PPh23ResultData;
}

const getCategoryLabel = (subType: string) => {
    switch (subType) {
        case 'SERVICE':
            return 'Jasa Teknik/Manajemen/Lainnya';
        case 'RENT':
            return 'Sewa Harta (Non-Tanah/Bangunan)';
        case 'DIVIDEND':
            return 'Dividen';
        case 'ROYALTY':
            return 'Royalti';
        case 'PRIZE':
            return 'Hadiah/Penghargaan';
        default:
            return subType;
    }
};

const PPh23ResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Laporan PPh Pasal 23"
            subtitle={<>Pajak Penghasilan atas Modal, Jasa, atau Hadiah</>}
        >
            {/* Main Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 print:gap-8 print:mb-6">
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Data Transaksi
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Jenis Objek Pajak</span>
                        <span className="font-bold text-slate-900 text-right">
                            {getCategoryLabel(data.subType)}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Nilai Bruto</span>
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
                        Status Wajib Pajak
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Status NPWP</span>
                        <span className="font-bold text-slate-900 text-right">
                            {data.hasNPWP ? 'Memiliki NPWP' : 'Tidak Ada NPWP'}
                        </span>

                        <span className="text-slate-500 print:text-slate-600">Tarif Pajak</span>
                        <span className="font-bold text-blue-600 text-right print:text-slate-900">
                            {(data.taxRate * 100).toFixed(2)}%
                        </span>

                        {!data.hasNPWP && (
                            <div className="col-span-2 text-xs text-red-500 font-medium text-right italic print:text-slate-500">
                                *Tarif naik 100% karena tidak memiliki NPWP
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Calculation Result Box */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mb-8 print:bg-transparent print:border-none print:p-0 print:mb-6">
                {/* Screen Header */}
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Calculator aria-hidden="true" size={16} className="text-blue-600" />
                    Rincian Pajak
                </h3>

                <div className="space-y-4 print:space-y-2">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0 print:items-end">
                        <div>
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                                PPh Pasal 23 Terutang
                            </p>
                            <p className="text-xs text-blue-600 font-medium print:text-slate-500">
                                Dipotong Pihak Pembayar
                            </p>
                        </div>
                        <p className="text-xl font-bold text-slate-900 print:text-lg">
                            {formatCurrency(data.taxAmount)}
                        </p>
                    </div>

                    <div className="p-3 bg-white rounded-lg border border-slate-100 print:border-none print:shadow-none print:p-0 print:flex print:justify-between print:items-end">
                        <p className="text-xs text-slate-500 uppercase font-bold mb-1 print:text-slate-600 print:mb-0">
                            Nominal Diterima Bersih
                        </p>
                        <p className="text-lg font-bold text-emerald-600 print:text-sm print:text-slate-900">
                            {formatCurrency(data.netReceived)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>Perhitungan PPh Pasal 23 atas penghasilan modal, jasa, hadiah, dan penghargaan.</li>
                    <li>
                        Jika penerima penghasilan tidak memiliki NPWP, tarif pemotongan menjadi 100% lebih
                        tinggi (Pasal 23 ayat 1a UU PPh).
                    </li>
                    <li>Bukti potong wajib dibuat oleh pihak pemotong pajak.</li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default PPh23ResultModal;
