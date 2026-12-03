import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes, formatReportRate } from './ReportContent';

interface PKBResultData {
    njkb: number;
    vehicleType: 'MOTOR' | 'MOBIL';
    progressiveIdx: number;
    provinceLabel: string;
    provinceLegal: string;
    progressiveRate: number;
    pkbPokok: number;
    swdkllj: number;
    adminStnk: number;
    totalEstimate: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: PKBResultData;
}

const PKBResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal isOpen onClose={onClose} title="Rincian pengesahan STNK tahunan" subtitle={data.provinceLabel}>
            <ReportTotal label="Estimasi biaya pengesahan tahunan" value={formatCurrency(data.totalEstimate)} />
            <div className="report-columns">
                <ReportSection title="Dasar pengenaan PKB">
                    <ReportRows rows={[
                        { label: 'Jenis kendaraan', value: data.vehicleType === 'MOTOR' ? 'Sepeda motor' : 'Mobil' },
                        { label: 'Urutan kepemilikan', value: data.progressiveIdx },
                        { label: 'Nilai jual kendaraan bermotor', value: formatCurrency(data.njkb) },
                        { label: 'Tarif PKB', value: formatReportRate(data.progressiveRate) },
                    ]} />
                </ReportSection>
                <ReportSection title="Komponen pembayaran">
                    <ReportRows rows={[
                        { label: 'Pokok PKB', value: formatCurrency(data.pkbPokok) },
                        { label: 'SWDKLLJ', value: formatCurrency(data.swdkllj) },
                        { label: 'Administrasi STNK', value: formatCurrency(data.adminStnk) },
                    ]} />
                </ReportSection>
            </div>
            <ReportNotes><p>Acuan wilayah: {data.provinceLegal}. Estimasi mencakup pengesahan tahunan. Penggantian pelat dan penerbitan STNK lima tahunan memerlukan perhitungan terpisah.</p></ReportNotes>
        </ReportModal>
    );
};

export default PKBResultModal;
