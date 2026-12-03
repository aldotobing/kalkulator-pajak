import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes } from './ReportContent';

interface PPhBadanResultData {
    omzet: number;
    hpp: number;
    expenses: number;
    fiscalCorrection: number;
    commercialProfit: number;
    pkpFinal: number;
    taxAmount: number;
    taxMethod: string;
    useUMKM: boolean;
    isSmallBusiness: boolean;
    isMediumBusiness: boolean;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: PPhBadanResultData;
}

const PPhBadanResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal isOpen onClose={onClose} title="Laporan penghitungan PPh badan" subtitle={data.taxMethod}>
            <ReportTotal label="Estimasi PPh badan setahun" value={formatCurrency(data.taxAmount)} />
            <div className="report-columns">
                <ReportSection title="Dasar penghitungan tahunan">
                    <ReportRows rows={[
                        { label: 'Peredaran bruto', value: formatCurrency(data.omzet) },
                        ...(!data.useUMKM ? [{ label: 'Harga pokok penjualan', value: formatCurrency(data.hpp) }] : []),
                        ...(!data.useUMKM ? [{ label: 'Biaya operasional', value: formatCurrency(data.expenses) }] : []),
                        ...(!data.useUMKM ? [{ label: 'Laba komersial', value: formatCurrency(data.commercialProfit) }] : []),
                    ]} />
                </ReportSection>
                {!data.useUMKM && (<ReportSection title="Rekonsiliasi fiskal">
                    <ReportRows rows={[
                        { label: 'Laba komersial', value: formatCurrency(data.commercialProfit) },
                        { label: 'Koreksi fiskal', value: formatCurrency(data.fiscalCorrection) },
                        { label: 'Penghasilan kena pajak', value: formatCurrency(data.pkpFinal) },
                    ]} />
                </ReportSection>)}
            </div>
            <ReportNotes><p>{data.useUMKM ? 'PPh final dihitung sebesar 0,5% dari peredaran bruto setahun.' : data.isSmallBusiness ? 'Fasilitas Pasal 31E diperhitungkan atas seluruh penghasilan kena pajak.' : data.isMediumBusiness ? 'Fasilitas Pasal 31E diperhitungkan secara proporsional atas bagian penghasilan kena pajak yang memenuhi batas peredaran bruto.' : 'Tarif umum diterapkan atas penghasilan kena pajak setelah koreksi fiskal.'}</p></ReportNotes>
        </ReportModal>
    );
};

export default PPhBadanResultModal;
