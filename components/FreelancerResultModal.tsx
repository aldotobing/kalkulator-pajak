import React from 'react';
import ReportModal from './ReportModal';
import { formatCurrency } from '../services/taxLogic';
import { ReportRows, ReportSection, ReportTotal, formatReportRate } from './ReportContent';

interface TaxLayer {
    layer: string;
    rate: number;
    amount: number;
}

interface FreelancerResultData {
    grossIncome: number;
    professionLabel: string;
    normaRate: number;
    netIncome: number;
    maritalStatus: string;
    children: number;
    ptkp: number;
    pkp: number;
    annualTax: number;
    taxLayers: TaxLayer[];
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    data: FreelancerResultData;
}

const FreelancerResultModal: React.FC<Props> = ({ isOpen, onClose, data }) => {
    if (!isOpen) return null;

    return (
        <ReportModal isOpen onClose={onClose} title="Laporan PPh orang pribadi atas pekerjaan bebas" subtitle={data.professionLabel}>
            <ReportTotal label="Estimasi PPh terutang setahun" value={formatCurrency(data.annualTax)} />
            <div className="report-columns">
                <ReportSection title="Penghitungan penghasilan neto">
                    <ReportRows rows={[
                        { label: 'Peredaran bruto setahun', value: formatCurrency(data.grossIncome) },
                        { label: 'Persentase norma (NPPN)', value: formatReportRate(data.normaRate) },
                        { label: 'Penghasilan neto setahun', value: formatCurrency(data.netIncome) },
                    ]} />
                </ReportSection>
                <ReportSection title="Dasar penghitungan PPh">
                    <ReportRows rows={[
                        { label: 'Status PTKP', value: `${data.maritalStatus}/${data.children}` },
                        { label: 'Penghasilan tidak kena pajak', value: formatCurrency(data.ptkp) },
                        { label: 'Penghasilan kena pajak', value: formatCurrency(data.pkp) },
                    ]} />
                </ReportSection>
            </div>
            <ReportSection title="Pajak per lapisan tarif">
                {data.taxLayers.length ? <ReportRows rows={data.taxLayers.map((layer, index) => ({
                    label: `Lapisan ${index + 1} · ${layer.layer}`, value: formatCurrency(layer.amount),
                }))} /> : <p>Penghasilan kena pajak nihil.</p>}
            </ReportSection>
        </ReportModal>
    );
};

export default FreelancerResultModal;
