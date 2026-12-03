import React from 'react';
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

    const currentDate = new Date();
    const period = currentDate.toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    });

    // Calculate totals
    const totalEarnings = result.grossForTax;
    const bpjsJHT = result.pensionDeduction; // 2%
    const bpjsHealth = Math.min(formState.grossSalary, 12000000) * 0.01; // 1%
    const totalDeductions = result.monthlyTax + bpjsJHT + bpjsHealth + (formState.zakat || 0);
    const takeHomePay = totalEarnings - totalDeductions;

    return (
        <ReportModal
            isOpen={isOpen}
            onClose={onClose}
            title="Slip Gaji"
            subtitle={<>Periode: {period}</>}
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

            {/* Earnings & Deductions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 print:gap-8 print:mb-6">
                {/* Earnings */}
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Penerimaan (Earnings)
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">Gaji Pokok</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(formState.grossSalary)}
                        </span>

                        {formState.allowance > 0 && (
                            <>
                                <span className="text-slate-500 print:text-slate-600">Tunjangan Tetap</span>
                                <span className="font-bold text-slate-900 text-right">
                                    {formatCurrency(formState.allowance)}
                                </span>
                            </>
                        )}

                        {formState.method === PPh21Method.GROSS_UP && (
                            <>
                                <span className="text-emerald-600 font-medium print:text-slate-600">
                                    Tunjangan Pajak
                                </span>
                                <span className="font-bold text-emerald-600 text-right print:text-slate-900">
                                    {formatCurrency(result.taxAllowance)}
                                </span>
                            </>
                        )}

                        {result.insuranceAmount > 0 && (
                            <>
                                <span className="text-slate-400 text-xs print:text-slate-600">
                                    Tunjangan JKK/JKM
                                </span>
                                <span className="text-slate-400 text-xs text-right print:text-slate-900">
                                    {formatCurrency(result.insuranceAmount)}
                                </span>
                            </>
                        )}

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Total Penerimaan</span>
                        <span className="font-bold text-slate-900 text-right">
                            {formatCurrency(totalEarnings)}
                        </span>
                    </div>
                </div>

                {/* Deductions */}
                <div className="space-y-4 print:space-y-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-3 print:text-slate-600 print:border-slate-200">
                        Potongan (Deductions)
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-sm print:gap-y-1">
                        <span className="text-slate-500 print:text-slate-600">
                            PPh 21 (TER {result.terCategory})
                        </span>
                        <span className="font-medium text-red-500 text-right print:text-slate-900">
                            ({formatCurrency(result.monthlyTax)})
                        </span>

                        <span className="text-slate-500 print:text-slate-600">BPJS JHT (2%)</span>
                        <span className="font-medium text-red-500 text-right print:text-slate-900">
                            ({formatCurrency(bpjsJHT)})
                        </span>

                        <span className="text-slate-500 print:text-slate-600">BPJS Kesehatan (1%)</span>
                        <span className="font-medium text-red-500 text-right print:text-slate-900">
                            ({formatCurrency(bpjsHealth)})
                        </span>

                        {formState.zakat > 0 && (
                            <>
                                <span className="text-slate-500 print:text-slate-600">Zakat/Sumbangan</span>
                                <span className="font-medium text-red-500 text-right print:text-slate-900">
                                    ({formatCurrency(formState.zakat)})
                                </span>
                            </>
                        )}

                        {result.insuranceAmount > 0 && (
                            <>
                                <span className="text-slate-400 text-xs print:text-slate-600">
                                    Potongan JKK/JKM
                                </span>
                                <span className="text-slate-400 text-xs text-right print:text-slate-900">
                                    ({formatCurrency(result.insuranceAmount)})
                                </span>
                            </>
                        )}

                        <div className="col-span-2 h-px bg-slate-100 my-1 print:bg-slate-200"></div>

                        <span className="font-bold text-slate-900">Total Potongan</span>
                        <span className="font-bold text-red-600 text-right print:text-slate-900">
                            ({formatCurrency(totalDeductions)})
                        </span>
                    </div>
                </div>
            </div>

            {/* Take Home Pay - Prominent */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 mb-6 print:bg-transparent print:border-none print:p-0 print:mb-6">
                <div className="flex justify-between items-center p-4 bg-slate-900 rounded-lg text-white print:bg-slate-900 print:text-white print:border print:border-slate-900">
                    <div>
                        <p className="text-xs text-slate-400 uppercase font-bold mb-1 tracking-wider">
                            GAJI BERSIH (TAKE HOME PAY)
                        </p>
                        <p className="text-xs text-emerald-400 font-medium">
                            Estimasi penerimaan bersih bulanan
                        </p>
                    </div>
                    <p className="text-2xl font-bold print:text-xl">{formatCurrency(takeHomePay)}</p>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-100 pt-4">
                <p className="font-bold mb-1">Catatan:</p>
                <ul className="list-disc list-inside space-y-0.5">
                    <li>Slip gaji ini adalah simulasi berdasarkan data yang diinputkan.</li>
                    <li>
                        Potongan PPh 21 menggunakan metode TER (Tarif Efektif Rata-rata) sesuai PP 58/2023.
                    </li>
                    <li>BPJS dihitung berdasarkan peraturan terbaru dengan batasan upah maksimal.</li>
                    <li>Untuk keperluan resmi, silakan gunakan slip gaji dari HRD perusahaan Anda.</li>
                </ul>
            </div>
        </ReportModal>
    );
};

export default PayslipModal;
