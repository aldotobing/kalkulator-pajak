import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes, formatReportRate } from './ReportContent';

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
        <ReportModal isOpen onClose={onClose} title="Rincian pajak penjualan atas barang mewah" subtitle={data.categoryLabel}>
            <ReportTotal label="Estimasi harga jual termasuk pajak" value={formatCurrency(data.totalAmount)} />
            <div className="report-columns">
                <ReportSection title="Dasar pengenaan pajak">
                    <ReportRows rows={[
                        { label: 'Harga sebelum pajak', value: formatCurrency(data.amount) },
                        { label: 'Tarif PPnBM', value: formatReportRate(data.ppnbmRate) },
                        { label: 'Perlakuan PPN', value: data.includePPN ? 'Termasuk dalam estimasi' : 'Dikecualikan dari estimasi' },
                    ]} />
                </ReportSection>
                <ReportSection title="Komponen pajak">
                    <ReportRows rows={[
                        { label: 'PPnBM', value: formatCurrency(data.ppnbmAmount) },
                        ...(data.includePPN ? [{ label: 'PPN', value: formatCurrency(data.ppnAmount) }] : []),
                    ]} />
                </ReportSection>
            </div>
            <ReportNotes><p>Harga barang sebelum pajak menjadi dasar penghitungan setiap komponen pajak yang dipilih.</p></ReportNotes>
        </ReportModal>
    );
};

export default PPnBMResultModal;
