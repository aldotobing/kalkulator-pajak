import React from 'react';
import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportTotal } from './ReportContent';
import { PPh21State, PPh21Result, PPh21Method } from '../types';
import { formatCurrency } from '../services/taxLogic';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    result: PPh21Result;
    formState: PPh21State;
}

const TaxResultModal: React.FC<Props> = ({ isOpen, onClose, result, formState }) => {
    if (!isOpen) return null;
    const grossUp = formState.method === PPh21Method.GROSS_UP;
    const rate = result.terRate.toLocaleString('id-ID', { style: 'percent', maximumFractionDigits: 2 });

    return (
        <ReportModal isOpen onClose={onClose} title="Laporan pemotongan PPh Pasal 21"
            subtitle={`Pegawai tetap · ${grossUp ? 'Metode gross up dengan tunjangan pajak' : 'Metode gross'} · PTKP ${formState.maritalStatus}/${formState.children} · ${formState.hasNPWP ? 'Memiliki NPWP' : 'Tanpa NPWP'}`}>
            <div className="payroll-statement">
                <ReportTotal label="Estimasi pemotongan per bulan" value={formatCurrency(result.monthlyTax)}
                    detail={`Januari–November · Tarif efektif rata-rata (TER) kategori ${result.terCategory}, ${rate}`} />
                <div className="report-columns">
                    <ReportSection title="Dasar pemotongan bulanan">
                        <ReportRows rows={[
                            { label: 'Gaji pokok', value: formatCurrency(formState.grossSalary) },
                            { label: 'Tunjangan tetap', value: formatCurrency(formState.allowance) },
                            ...(result.insuranceAmount ? [{ label: 'Premi JKK dan JKM', value: formatCurrency(result.insuranceAmount) }] : []),
                            ...(grossUp ? [{ label: 'Tunjangan pajak', value: formatCurrency(result.taxAllowance) }] : []),
                            { label: 'Penghasilan bruto bulanan', value: formatCurrency(result.grossForTax) },
                        ]} />
                    </ReportSection>
                    <ReportSection title="Dasar penghitungan tahunan">
                        <ReportRows rows={[
                            { label: 'THR dan bonus setahun', value: formatCurrency(formState.thrBonus) },
                            { label: 'Bruto termasuk THR dan bonus', value: formatCurrency(result.annualGross) },
                            { label: 'Biaya jabatan', value: formatCurrency(result.biayaJabatan) },
                            { label: 'Iuran pensiun setahun', value: formatCurrency(result.pensionDeduction * 12) },
                            ...(formState.zakat ? [{ label: 'Zakat dan sumbangan setahun', value: formatCurrency(formState.zakat * 12) }] : []),
                            { label: 'Penghasilan neto', value: formatCurrency(result.netIncome) },
                            { label: 'Penghasilan tidak kena pajak', value: formatCurrency(result.ptkp) },
                            { label: 'Penghasilan kena pajak', value: formatCurrency(result.pkp) },
                        ]} />
                    </ReportSection>
                </div>
                <ReportSection title="Rekonsiliasi Desember">
                    <ReportRows rows={[
                        { label: 'PPh Pasal 21 setahun', value: formatCurrency(result.annualTax) },
                        { label: 'Akumulasi pemotongan Januari–November', value: formatCurrency(result.taxJanToNov) },
                        { label: result.taxDecember < 0 ? 'Kelebihan pemotongan' : 'Sisa pemotongan Desember', value: formatCurrency(Math.abs(result.taxDecember)) },
                    ]} />
                </ReportSection>
                <p className="payroll-note">Proyeksi menggunakan penghasilan bulanan yang sama selama 12 bulan. THR dan bonus diperhitungkan satu kali. Selisih Desember dihitung dari pajak setahun menurut tarif Pasal 17 dikurangi pemotongan Januari–November.</p>
            </div>
        </ReportModal>
    );
};

export default TaxResultModal;
