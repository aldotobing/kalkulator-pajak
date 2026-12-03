import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes, formatReportRate } from './ReportContent';

interface BeaCukaiResultData {
    categoryLabel: string;
    fob: number;
    insurance: number;
    freight: number;
    cifUSD: number;
    kurs: number;
    cifIDR: number;
    isBelowThreshold: boolean;
    beaMasukRate: number;
    beaMasuk: number;
    ppn: number;
    pphRate: number;
    pph: number;
    totalPajak: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: BeaCukaiResultData;
}

const BeaCukaiResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    const formatUSD = (val: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

    return (
        <ReportModal isOpen onClose={onClose} title="Rincian bea masuk dan pajak impor" subtitle={data.categoryLabel}>
            <ReportTotal label="Estimasi total pungutan impor" value={formatCurrency(data.totalPajak)} />
            <div className="report-columns">
                <ReportSection title="Penetapan nilai pabean">
                    <ReportRows rows={[
                        { label: 'Harga barang (FOB)', value: formatUSD(data.fob) },
                        { label: 'Asuransi', value: formatUSD(data.insurance) },
                        { label: 'Biaya angkut', value: formatUSD(data.freight) },
                        { label: 'Nilai CIF', value: formatUSD(data.cifUSD) },
                        { label: 'Kurs per USD', value: formatCurrency(data.kurs) },
                        { label: 'Nilai pabean dalam rupiah', value: formatCurrency(data.cifIDR) },
                    ]} />
                </ReportSection>
                <ReportSection title="Pungutan atas barang kiriman">
                    <ReportRows rows={[
                        { label: 'Tarif bea masuk', value: formatReportRate(data.beaMasukRate) },
                        { label: 'Bea masuk', value: formatCurrency(data.beaMasuk) },
                        { label: 'PPN impor', value: formatCurrency(data.ppn) },
                        { label: 'Tarif PPh impor', value: formatReportRate(data.pphRate) },
                        { label: 'PPh impor', value: formatCurrency(data.pph) },
                    ]} />
                </ReportSection>
            </div>
            <ReportNotes><p>{data.isBelowThreshold ? 'Nilai FOB berada dalam batas pembebasan bea masuk pada perhitungan ini.' : 'Nilai FOB melampaui batas pembebasan. Tarif bea masuk mengikuti kategori barang.'} Nilai pabean menggunakan CIF dan kurs yang dipilih. Bea masuk dibulatkan ke atas ke ribuan rupiah.</p></ReportNotes>
        </ReportModal>
    );
};

export default BeaCukaiResultModal;
