import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes, formatReportRate } from './ReportContent';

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
        <ReportModal isOpen onClose={onClose} title="Laporan pemotongan PPh Pasal 23" subtitle={getCategoryLabel(data.subType)}>
            <ReportTotal label="PPh Pasal 23 yang dipotong" value={formatCurrency(data.taxAmount)} />
            <div className="report-columns">
                <ReportSection title="Dasar pemotongan">
                    <ReportRows rows={[
                        { label: 'Penghasilan bruto', value: formatCurrency(data.amount) },
                        { label: 'Status NPWP', value: data.hasNPWP ? 'Memiliki NPWP' : 'Tanpa NPWP' },
                        { label: 'Tarif pemotongan', value: formatReportRate(data.taxRate) },
                    ]} />
                </ReportSection>
                <ReportSection title="Pembayaran kepada penerima">
                    <ReportRows rows={[
                        { label: 'Penghasilan bruto', value: formatCurrency(data.amount) },
                        { label: 'Pemotongan PPh Pasal 23', value: formatCurrency(data.taxAmount) },
                        { label: 'Penghasilan bersih', value: formatCurrency(data.netReceived) },
                    ]} />
                </ReportSection>
            </div>
            {!data.hasNPWP && <ReportNotes><p>Tarif pada perhitungan ini sudah mencakup penyesuaian atas status tanpa NPWP.</p></ReportNotes>}
        </ReportModal>
    );
};

export default PPh23ResultModal;
