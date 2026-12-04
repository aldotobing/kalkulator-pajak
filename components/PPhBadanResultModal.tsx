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
                        ...(!data.useUMKM ? [{ label: 'Koreksi fiskal bersih', value: formatCurrency(data.fiscalCorrection) }] : []),
                    ]} />
                </ReportSection>
                {!data.useUMKM && (<ReportSection title="Rekonsiliasi fiskal">
                    <ReportRows rows={[
                        { label: 'Laba komersial', value: formatCurrency(data.commercialProfit) },
                        { label: 'Koreksi fiskal', value: formatCurrency(data.fiscalCorrection) },
                        { label: 'PKP setelah pembulatan ke bawah Rp1.000', value: formatCurrency(data.pkpFinal) },
                    ]} />
                </ReportSection>)}
            </div>
            <ReportNotes><p>{data.useUMKM ? 'PPh Final dihitung sebesar 0,5% dari peredaran bruto setahun. Pastikan badan usaha masih memenuhi jangka waktu penggunaan skema UMKM.' : data.isSmallBusiness ? 'Fasilitas Pasal 31E diperhitungkan atas seluruh PKP.' : data.isMediumBusiness ? 'Fasilitas Pasal 31E diperhitungkan secara proporsional atas bagian PKP yang sebanding dengan batas peredaran bruto Rp4,8 miliar.' : 'Tarif umum diterapkan atas PKP setelah koreksi fiskal.'} Estimasi tidak menggantikan perhitungan SPT berdasarkan pembukuan dan ketentuan yang berlaku.</p></ReportNotes>
        </ReportModal>
    );
};

export default PPhBadanResultModal;
