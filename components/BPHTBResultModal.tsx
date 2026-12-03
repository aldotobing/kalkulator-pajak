import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, ReportNotes } from './ReportContent';

interface BPHTBResultData {
    price: number;
    region: string;
    npoptkp: number;
    pphAmount: number;
    sellerReceived: number;
    bphtbAmount: number;
    includeLegalFees: boolean;
    notaryFee: number;
    pnbpFee: number;
    totalLegalFees: number;
    buyerCost: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: BPHTBResultData;
}

const BPHTBResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal isOpen onClose={onClose} title="Rincian pajak pengalihan hak atas tanah dan bangunan" subtitle={data.region}>
            <ReportTotal label="Estimasi total biaya pembeli" value={formatCurrency(data.buyerCost)} />
            <div className="report-columns">
                <ReportSection title="Perhitungan pihak penjual">
                    <ReportRows rows={[
                        { label: 'Harga transaksi', value: formatCurrency(data.price) },
                        { label: 'PPh final penjual (2,5%)', value: formatCurrency(data.pphAmount) },
                        { label: 'Penerimaan bersih penjual', value: formatCurrency(data.sellerReceived) },
                    ]} />
                </ReportSection>
                <ReportSection title="Perhitungan pihak pembeli">
                    <ReportRows rows={[
                        { label: 'Harga transaksi', value: formatCurrency(data.price) },
                        { label: 'NPOPTKP', value: formatCurrency(data.npoptkp) },
                        { label: 'BPHTB (5%)', value: formatCurrency(data.bphtbAmount) },
                        ...(data.includeLegalFees ? [{ label: 'Jasa notaris / PPAT', value: formatCurrency(data.notaryFee) }] : []),
                        ...(data.includeLegalFees ? [{ label: 'PNBP balik nama', value: formatCurrency(data.pnbpFee) }] : []),
                        ...(data.includeLegalFees ? [{ label: 'Jumlah biaya legal', value: formatCurrency(data.totalLegalFees) }] : []),
                    ]} />
                </ReportSection>
            </div>
            <ReportNotes><p>BPHTB dihitung atas nilai transaksi setelah pengurangan NPOPTKP. {data.includeLegalFees ? 'Total pembeli mencakup estimasi biaya notaris dan balik nama.' : 'Total pembeli mencakup harga transaksi dan BPHTB.'}</p></ReportNotes>
        </ReportModal>
    );
};

export default BPHTBResultModal;
