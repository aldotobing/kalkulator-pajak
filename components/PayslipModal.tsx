import React from 'react';
import { ReportRows, ReportSection, ReportTotal } from './ReportContent';
import ReportModal from './ReportModal';
import { PPh21State, PPh21Result, PPh21Method } from '../types';
import { formatCurrency } from '../services/taxLogic';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    result: PPh21Result;
    formState: PPh21State;
}

const PayslipModal: React.FC<Props> = ({ isOpen, onClose, result, formState }) => {
    const [companyName, setCompanyName] = React.useState('');
    const [companyAddress, setCompanyAddress] = React.useState('');
    const [employeeName, setEmployeeName] = React.useState('');

    if (!isOpen) return null;

    const grossUp = formState.method === PPh21Method.GROSS_UP;
    const totalEarnings = formState.grossSalary + formState.allowance + result.taxAllowance;
    const healthContribution = Math.min(formState.grossSalary, 12000000) * 0.01;
    const totalDeductions = result.monthlyTax + result.pensionDeduction + healthContribution + formState.zakat;
    const takeHomePay = totalEarnings - totalDeductions;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Rincian penghasilan karyawan"
            subtitle="Simulasi slip gaji bulanan · Masa Januari–November"
            kind="payslip"
        >
            <section className="payslip-identity">
                <div className="no-print payslip-fields">
                    <p className="text-xs text-slate-500">
                        Lengkapi identitas sebelum mencetak slip simulasi.
                    </p>
                    <label>
                        Nama perusahaan
                        <input
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="Nama perusahaan"
                        />
                    </label>
                    <label>
                        Alamat perusahaan
                        <textarea
                            value={companyAddress}
                            onChange={(e) => setCompanyAddress(e.target.value)}
                            placeholder="Alamat perusahaan"
                            rows={2}
                        />
                    </label>
                    <label>
                        Nama karyawan
                        <input
                            value={employeeName}
                            onChange={(e) => setEmployeeName(e.target.value)}
                            placeholder="Nama karyawan"
                        />
                    </label>
                </div>
                <div className="payslip-printed-identity">
                    <p className="font-bold text-lg">{companyName || 'Nama perusahaan: —'}</p>
                    <p className="text-sm text-slate-500">{companyAddress || 'Alamat perusahaan: —'}</p>
                    <p className="mt-4">
                        <strong>Nama karyawan:</strong> {employeeName || '—'}
                    </p>
                </div>
                <p className="text-xs text-slate-500 mt-4">
                    Status pajak:{' '}
                    <strong>
                        {formState.maritalStatus}/{formState.children} ·{' '}
                        {formState.hasNPWP ? 'NPWP' : 'Non-NPWP'}
                    </strong>
                </p>
            </section>

            <div className="payroll-statement">
                <div className="report-columns">
                    <ReportSection title="Penghasilan tunai">
                        <ReportRows rows={[
                            { label: 'Gaji pokok', value: formatCurrency(formState.grossSalary) },
                            ...(formState.allowance ? [{ label: 'Tunjangan tetap', value: formatCurrency(formState.allowance) }] : []),
                            ...(grossUp ? [{ label: 'Tunjangan pajak', value: formatCurrency(result.taxAllowance) }] : []),
                            { label: 'Total penghasilan tunai', value: formatCurrency(totalEarnings) },
                        ]} />
                    </ReportSection>
                    <ReportSection title="Potongan karyawan">
                        <ReportRows rows={[
                            { label: `PPh Pasal 21 (TER ${result.terCategory})`, value: formatCurrency(result.monthlyTax) },
                            { label: formState.manualPensionFee > 0 ? 'Iuran pensiun' : 'Iuran JHT dan JP', value: formatCurrency(result.pensionDeduction) },
                            { label: 'BPJS Kesehatan', value: formatCurrency(healthContribution) },
                            ...(formState.zakat ? [{ label: 'Zakat dan sumbangan', value: formatCurrency(formState.zakat) }] : []),
                            { label: 'Total potongan', value: formatCurrency(totalDeductions) },
                        ]} />
                    </ReportSection>
                </div>
                <ReportTotal label="Penghasilan bersih per bulan" value={formatCurrency(takeHomePay)} />
                {result.insuranceAmount > 0 && <p className="payroll-note">Premi JKK dan JKM sebesar {formatCurrency(result.insuranceAmount)} dibayar oleh pemberi kerja dan diperhitungkan dalam dasar pemotongan PPh Pasal 21.</p>}
            </div>
        </ReportModal>
    );
};

export default PayslipModal;
