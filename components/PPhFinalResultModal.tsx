import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes, formatReportRate } from './ReportContent';

interface PPhFinalResultData {
    amount: number;
    categoryLabel: string;
    taxRate: number;
    taxAmount: number;
    netReceived: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: PPhFinalResultData;
}

const PPhFinalResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal isOpen onClose={onClose} title="Laporan PPh final Pasal 4 ayat (2)" subtitle={data.categoryLabel}>
            <ReportTotal label="Estimasi PPh final" value={formatCurrency(data.taxAmount)} />
            <div className="report-columns">
                <ReportSection title="Dasar pengenaan pajak">
                    <ReportRows rows={[
                        { label: 'Nilai transaksi atau peredaran bruto', value: formatCurrency(data.amount) },
                        { label: 'Tarif final', value: formatReportRate(data.taxRate) },
                    ]} />
                </ReportSection>
                <ReportSection title="Hasil transaksi">
                    <ReportRows rows={[
                        { label: 'PPh final atas transaksi', value: formatCurrency(data.taxAmount) },
                        { label: 'Nilai setelah pajak', value: formatCurrency(data.netReceived) },
                    ]} />
                </ReportSection>
            </div>
            <ReportNotes><p>Nilai setelah pajak merupakan selisih antara nilai transaksi dan PPh final. Simpan bukti potong atau bukti setor untuk pelaporan SPT Tahunan.</p></ReportNotes>
        </ReportModal>
    );
};

export default PPhFinalResultModal;
