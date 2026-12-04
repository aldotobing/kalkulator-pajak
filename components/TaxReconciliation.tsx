import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportTotal, ReportNotes } from './ReportContent';
import React, { useState, useEffect } from 'react';
import { MaritalStatus } from '../types';
import { formatCurrency } from '../services/taxLogic';
import { AlertCircle, Calendar, CheckCircle, ChevronDown, ClipboardList, Copy, FileText, Info, RefreshCw, TrendingUp } from 'lucide-react';

interface MonthlyData {
    month: number;
    grossSalary: number;
    allowance: number;
    bonus: number;
    withholding: number; // Actual tax withheld (from payslip)
}

interface ReconciliationState {
    year: number;
    ptkpStatus: MaritalStatus;
    dependents: number;
    hasNPWP: boolean;
    monthlyData: MonthlyData[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

const TaxReconciliation: React.FC<{ onContextUpdate: (ctx: string) => void }> = ({ onContextUpdate }) => {
    const [isReportOpen, setIsReportOpen] = useState(false);
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth(); // 0-11
    const [expandedMonth, setExpandedMonth] = useState<number | null>(currentMonth + 1);

    const [state, setState] = useState<ReconciliationState>(() => {
        // Load from localStorage
        const saved = localStorage.getItem(`taxReconciliation_${currentYear}`);
        if (saved) {
            return JSON.parse(saved);
        }

        // Initialize empty state
        return {
            year: currentYear,
            ptkpStatus: MaritalStatus.TK,
            dependents: 0,
            hasNPWP: true,
            monthlyData: Array.from({ length: 12 }, (_, i) => ({
                month: i + 1,
                grossSalary: 0,
                allowance: 0,
                bonus: 0,
                withholding: 0
            }))
        };
    });

    // Save to localStorage whenever state changes
    useEffect(() => {
        localStorage.setItem(`taxReconciliation_${currentYear}`, JSON.stringify(state));
    }, [state, currentYear]);

    // Calculate PTKP
    const calculatePTKP = () => {
        let ptkp = 54000000; // TK/0 base
        if (state.ptkpStatus === MaritalStatus.K) ptkp += 4500000;
        ptkp += state.dependents * 4500000;
        return ptkp;
    };

    // Calculate annual tax using Pasal 17 (actual liability)
    const calculateAnnualTax = (annualIncome: number) => {
        const ptkp = calculatePTKP();
        const pkp = Math.max(0, annualIncome - ptkp);

        let tax = 0;
        if (pkp <= 60000000) {
            tax = pkp * 0.05;
        } else if (pkp <= 250000000) {
            tax = 60000000 * 0.05 + (pkp - 60000000) * 0.15;
        } else if (pkp <= 500000000) {
            tax = 60000000 * 0.05 + 190000000 * 0.15 + (pkp - 250000000) * 0.25;
        } else if (pkp <= 5000000000) {
            tax = 60000000 * 0.05 + 190000000 * 0.15 + 250000000 * 0.25 + (pkp - 500000000) * 0.30;
        } else {
            tax = 60000000 * 0.05 + 190000000 * 0.15 + 250000000 * 0.25 + 4500000000 * 0.30 + (pkp - 5000000000) * 0.35;
        }

        return state.hasNPWP ? tax : tax * 1.2;
    };

    // Calculate YTD values
    const calculateYTD = () => {
        let ytdMonthlyIncome = 0; // Sum of actual monthly income
        let ytdWithholding = 0;
        let monthCount = 0;

        state.monthlyData.forEach((month, idx) => {
            if (idx <= currentMonth) { // Only count months up to current
                ytdMonthlyIncome += (month.grossSalary + month.allowance + month.bonus);
                ytdWithholding += month.withholding;
                monthCount++;
            }
        });

        // Annualize: project full year income based on YTD average
        const annualIncome = monthCount > 0 ? (ytdMonthlyIncome / monthCount) * 12 : 0;
        const ytdActualTax = calculateAnnualTax(annualIncome);

        // Calculate what the tax SHOULD be for the months that have passed
        const ytdExpectedTax = (ytdActualTax / 12) * monthCount;
        const difference = ytdWithholding - ytdExpectedTax;

        return {
            ytdIncome: annualIncome,
            ytdWithholding,
            ytdActualTax: ytdExpectedTax, // This is YTD expected, not full year
            difference
        };
    };

    // Project December adjustment
    const projectDecember = () => {
        // Sum all 12 months of income
        const totalMonthlyIncome = state.monthlyData.reduce((sum, m) =>
            sum + m.grossSalary + m.allowance + m.bonus, 0
        );

        // Calculate average monthly income and annualize
        const avgMonthlyIncome = totalMonthlyIncome / 12;
        const annualIncome = avgMonthlyIncome * 12;

        const totalAnnualTax = calculateAnnualTax(annualIncome);
        const jan_nov_withholding = state.monthlyData.slice(0, 11).reduce((sum, m) => sum + m.withholding, 0);
        const decemberTax = totalAnnualTax - jan_nov_withholding;

        return { totalAnnualTax, jan_nov_withholding, decemberTax };
    };

    const handleMonthlyChange = (monthIndex: number, field: keyof MonthlyData, value: string) => {
        const numValue = value.replace(/[^0-9]/g, '');
        const parsed = numValue ? parseInt(numValue) : 0;

        setState(prev => ({
            ...prev,
            monthlyData: prev.monthlyData.map((m, idx) =>
                idx === monthIndex ? { ...m, [field]: parsed } : m
            )
        }));
    };

    const handleCopyToAll = (monthIndex: number) => {
        const sourceMonth = state.monthlyData[monthIndex];
        setState(prev => ({
            ...prev,
            monthlyData: prev.monthlyData.map((m, idx) =>
                idx > monthIndex ? { ...m, grossSalary: sourceMonth.grossSalary, allowance: sourceMonth.allowance } : m
            )
        }));
    };

    const handleReset = () => {
        if (confirm('Hapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
            // Reset to empty state
            const emptyData: ReconciliationState = {
                year: currentYear,
                ptkpStatus: MaritalStatus.TK,
                dependents: 0,
                hasNPWP: true,
                monthlyData: Array.from({ length: 12 }, (_, i) => ({
                    month: i + 1,
                    grossSalary: 0,
                    allowance: 0,
                    bonus: 0,
                    withholding: 0
                }))
            };
            setState(emptyData);
        }
    };

    const handleLoadDummy = () => {
        // Load example data
        const dummyData: ReconciliationState = {
            year: currentYear,
            ptkpStatus: MaritalStatus.TK,
            dependents: 0,
            hasNPWP: true,
            monthlyData: [
                { month: 1, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 2, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 3, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 4, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 5, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 6, grossSalary: 15000000, allowance: 2000000, bonus: 15000000, withholding: 2420000 }, // THR in June
                { month: 7, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 8, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 9, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 10, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 11, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 725000 },
                { month: 12, grossSalary: 15000000, allowance: 2000000, bonus: 0, withholding: 0 } // December empty for adjustment
            ]
        };
        setState(dummyData);
    };

    const ytd = calculateYTD();
    const december = projectDecember();

    const overpaymentPercentage = ytd.ytdActualTax > 0 ? ((ytd.difference / ytd.ytdActualTax) * 100) : 0;
    const hasYtdData = state.monthlyData
        .slice(0, currentMonth + 1)
        .some(month => month.grossSalary + month.allowance + month.bonus + month.withholding > 0);
    const hasYearData = state.monthlyData
        .some(month => month.grossSalary + month.allowance + month.bonus + month.withholding > 0);
    const filledMonthCount = state.monthlyData
        .filter(month => month.grossSalary + month.allowance + month.bonus + month.withholding > 0)
        .length;

    const renderMonthlyInput = (
        monthIndex: number,
        field: Exclude<keyof MonthlyData, 'month'>,
        label: string,
        layout: 'desktop' | 'mobile'
    ) => {
        const id = `reconciliation-${layout}-${monthIndex + 1}-${field}`;
        const value = state.monthlyData[monthIndex][field];

        return (
            <label key={field} htmlFor={id} className="block min-w-0">
                <span className={layout === 'mobile' ? 'mb-1.5 block text-xs font-medium text-slate-500' : 'sr-only'}>
                    {label}
                </span>
                <input
                    id={id}
                    type="text"
                    inputMode="numeric"
                    value={value ? new Intl.NumberFormat('id-ID').format(value) : ''}
                    onChange={(event) => handleMonthlyChange(monthIndex, field, event.target.value)}
                    className={`w-full min-w-0 rounded-xl px-2.5 py-2 text-right text-sm font-medium tabular-nums outline-none transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] focus:ring-4 focus:ring-blue-500/10 ${
                        field === 'withholding'
                            ? 'bg-amber-50/80 text-slate-800 focus:border-amber-400'
                            : 'bg-white text-slate-800 focus:border-blue-400'
                    } ${layout === 'desktop' ? 'border border-slate-200' : 'border border-slate-200/80'}`}
                    placeholder="0"
                />
            </label>
        );
    };

    return (
        <div className="mx-auto max-w-6xl space-y-5 pb-8 font-sans">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Tahun pajak {state.year}</p>
                    <p className="mt-1 text-sm text-slate-500">Data berjalan sampai {MONTHS[currentMonth]}</p>
                </div>
                <button
                    type="button"
                    data-report-trigger
                    onClick={() => setIsReportOpen(true)}
                    className="no-print group inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-900/10 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:bg-slate-50 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:self-auto"
                >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105">
                        <FileText size={14} strokeWidth={1.7} />
                    </span>
                    Pratinjau laporan
                </button>
            </header>

            <details className="group overflow-hidden rounded-[1.5rem] bg-blue-50/70 ring-1 ring-blue-900/5">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-700 [&::-webkit-details-marker]:hidden">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 ring-1 ring-blue-900/5">
                        <Info size={17} strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-800">Cara kerja rekonsiliasi</span>
                        <span className="mt-0.5 block text-xs text-slate-500">TER bulanan dibandingkan dengan pajak tahunan Pasal 17</span>
                    </span>
                    <ChevronDown size={17} className="shrink-0 text-slate-500 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-open:rotate-180" />
                </summary>
                <p className="border-t border-blue-900/5 px-4 py-3 text-sm leading-relaxed text-slate-600 sm:px-16">
                    Perusahaan memotong PPh 21 setiap bulan menggunakan Tarif Efektif Rata-rata (TER). Pada akhir tahun,
                    jumlahnya dihitung ulang dengan tarif progresif Pasal 17. Selisih positif berarti lebih dipotong;
                    selisih negatif berarti masih ada pajak yang perlu dibayar. Hasil ini merupakan estimasi dari data yang Anda masukkan.
                </p>
            </details>

            {/* Status Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[0.95fr_1.2fr_0.9fr]">
                {/* YTD Position */}
                <div className="rounded-[1.75rem] bg-white p-5 ring-1 ring-slate-900/5 shadow-[0_24px_70px_-52px_rgba(15,23,42,0.28)] sm:p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className={`rounded-xl p-2.5 ${!hasYtdData ? 'bg-slate-100 text-slate-500' : ytd.difference > 0 ? 'bg-emerald-100 text-emerald-700' : ytd.difference < 0 ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                            {!hasYtdData ? <Calendar size={20} strokeWidth={1.7} /> : ytd.difference > 0 ? <TrendingUp size={20} strokeWidth={1.7} /> : <AlertCircle size={20} strokeWidth={1.7} />}
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500">Posisi tahun berjalan</p>
                            <p className="text-sm text-slate-400">{MONTHS[currentMonth]} {currentYear}</p>
                        </div>
                    </div>
                    <div className="mb-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                        {hasYtdData ? formatCurrency(Math.abs(ytd.difference)) : 'Menunggu data'}
                    </div>
                    <p className="mb-3 text-sm font-medium text-slate-600">
                        {!hasYtdData
                            ? 'Isi data penghasilan dan potongan bulan berjalan.'
                            : ytd.difference > 0
                                ? `Lebih dipotong · ${Math.abs(overpaymentPercentage).toFixed(1)}%`
                                : ytd.difference < 0
                                    ? `Kurang dipotong · ${Math.abs(overpaymentPercentage).toFixed(1)}%`
                                    : 'Pemotongan sesuai estimasi.'}
                    </p>

                    <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Pajak dipotong</dt>
                            <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(ytd.ytdWithholding)}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Estimasi seharusnya</dt>
                            <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(ytd.ytdActualTax)}</dd>
                        </div>
                    </dl>
                </div>

                {/* December Projection */}
                <div className="rounded-[1.75rem] bg-gradient-to-br from-blue-50/80 via-white to-white p-5 ring-1 ring-blue-900/10 shadow-[0_28px_75px_-52px_rgba(37,99,235,0.32)] sm:p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
                            <Calendar size={20} strokeWidth={1.7} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500">Penyesuaian akhir tahun</p>
                            <p className="text-sm text-slate-400">Estimasi potongan bulan Desember</p>
                        </div>
                    </div>
                    <div className="mb-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                        {hasYearData ? formatCurrency(Math.abs(december.decemberTax)) : 'Menunggu data'}
                    </div>
                    <p className="mb-3 text-sm font-medium text-slate-600">
                        {!hasYearData
                            ? 'Isi data bulanan untuk melihat proyeksi.'
                            : december.decemberTax > 0
                                ? 'Perkiraan pajak tambahan di Desember.'
                                : december.decemberTax < 0
                                    ? 'Perkiraan kelebihan potong di akhir tahun.'
                                    : 'Tidak ada penyesuaian tambahan.'}
                    </p>

                    <dl className="mt-4 space-y-2 border-t border-blue-900/10 pt-4 text-xs">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Estimasi pajak setahun</dt>
                            <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(december.totalAnnualTax)}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-slate-500">Potongan Jan–Nov</dt>
                            <dd className="font-semibold tabular-nums text-slate-800">{formatCurrency(december.jan_nov_withholding)}</dd>
                        </div>
                    </dl>
                </div>

                {/* Status */}
                <div className="rounded-[1.75rem] bg-white p-5 ring-1 ring-slate-900/5 shadow-[0_24px_70px_-52px_rgba(15,23,42,0.28)] sm:p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                            <TrendingUp size={20} strokeWidth={1.7} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500">Pemantauan selisih</p>
                            <p className="text-sm text-slate-400">TER vs estimasi Pasal 17</p>
                        </div>
                    </div>
                    <div className="mb-3 flex items-center gap-2.5">
                        {!hasYtdData ? (
                            <>
                                <Info className="text-slate-400" size={22} strokeWidth={1.7} />
                                <span className="text-base font-semibold text-slate-500">Belum dihitung</span>
                            </>
                        ) : Math.abs(overpaymentPercentage) < 5 ? (
                            <>
                                <CheckCircle className="text-emerald-600" size={22} strokeWidth={1.7} />
                                <span className="text-base font-semibold text-emerald-700">Dalam batas pantau</span>
                            </>
                        ) : (
                            <>
                                <AlertCircle className="text-amber-600" size={22} strokeWidth={1.7} />
                                <span className="text-base font-semibold text-amber-700">Perlu ditinjau</span>
                            </>
                        )}
                    </div>

                    <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                        {hasYtdData
                            ? `Selisih ${Math.abs(overpaymentPercentage).toFixed(1)}% dari estimasi pajak berjalan. Status ini hanya indikator awal, bukan penetapan pajak.`
                            : 'Status akan muncul setelah ada data penghasilan atau potongan.'}
                    </p>
                </div>
            </div>

            {/* Settings */}
            <section className="rounded-[2rem] bg-slate-100/80 p-1.5 ring-1 ring-slate-900/5">
                <div className="rounded-[calc(2rem-0.375rem)] bg-white p-4 sm:p-6">
                    <div className="mb-5">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Profil wajib pajak</p>
                        <h3 className="text-lg font-semibold tracking-tight text-slate-900">Dasar perhitungan</h3>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
                    <div>
                        <label htmlFor="reconciliation-ptkp" className="mb-2 block text-xs font-medium text-slate-600">Status PTKP</label>
                        <select
                            id="reconciliation-ptkp"
                            value={state.ptkpStatus}
                            onChange={(e) => setState(prev => ({ ...prev, ptkpStatus: e.target.value as MaritalStatus }))}
                            className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 font-semibold text-slate-900 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        >
                            <option value={MaritalStatus.TK}>TK (Lajang)</option>
                            <option value={MaritalStatus.K}>K (Menikah)</option>
                            <option value={MaritalStatus.HB}>HB (Pisah)</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="reconciliation-dependents" className="mb-2 block text-xs font-medium text-slate-600">Jumlah tanggungan</label>
                        <select
                            id="reconciliation-dependents"
                            value={state.dependents}
                            onChange={(e) => setState(prev => ({ ...prev, dependents: parseInt(e.target.value) }))}
                            className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 font-semibold text-slate-900 outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        >
                            {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                    <div>
                        <span className="mb-2 block text-xs font-medium text-slate-600">Status NPWP</span>
                        <button
                            type="button"
                            aria-pressed={state.hasNPWP}
                            onClick={() => setState(prev => ({ ...prev, hasNPWP: !prev.hasNPWP }))}
                            className={`min-h-12 w-full rounded-xl px-3.5 py-3 text-left text-sm font-semibold outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] focus-visible:ring-4 focus-visible:ring-blue-500/15 ${state.hasNPWP ? 'bg-blue-50 text-blue-800 ring-1 ring-blue-200' : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200'}`}
                        >
                            {state.hasNPWP ? 'Ada NPWP · tarif normal' : 'Tidak ada · tarif +20%'}
                        </button>
                    </div>
                    </div>
                </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] bg-slate-100/80 p-1.5 ring-1 ring-slate-900/5">
                <div className="rounded-[calc(2rem-0.375rem)] bg-white p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] sm:p-6">
                    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Catatan bulanan</p>
                            <h3 className="text-xl font-semibold tracking-tight text-slate-900">Penghasilan & potongan</h3>
                            <p className="mt-1 text-sm text-slate-500">
                                {filledMonthCount} dari 12 bulan berisi data · {currentYear}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={handleLoadDummy}
                                className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:bg-blue-800 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                            >
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                                    <ClipboardList size={15} strokeWidth={1.7} />
                                </span>
                                Isi contoh
                            </button>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-slate-500 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-rose-50 hover:text-rose-700 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
                            >
                                <RefreshCw size={15} strokeWidth={1.7} />
                                Reset
                            </button>
                        </div>
                    </div>

                    <p className="mb-4 rounded-2xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
                        Salin gaji pokok dan tunjangan ke bulan-bulan berikutnya lewat tombol salin. Bonus dan pajak yang dipotong tetap diisi per bulan.
                    </p>

                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[760px] text-sm">
                            <thead>
                                <tr className="border-b border-slate-200/80">
                                    <th className="py-3 pl-2 pr-4 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">Bulan</th>
                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">Gaji pokok</th>
                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">Tunjangan</th>
                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">Bonus / THR</th>
                                    <th className="px-2 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-slate-500">Pajak dipotong</th>
                                    <th className="px-2 py-3 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">Salin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {state.monthlyData.map((month, idx) => (
                                    <tr key={month.month} className={`border-b border-slate-100 ${idx <= currentMonth ? '' : 'bg-slate-50/60'}`}>
                                        <th scope="row" className="py-2.5 pl-2 pr-4 text-left font-semibold text-slate-800">
                                            <span>{MONTHS[idx]}</span>
                                            {idx > currentMonth && <span className="mt-0.5 block text-[10px] font-normal text-slate-400">Proyeksi</span>}
                                        </th>
                                        <td className="px-2 py-2.5">{renderMonthlyInput(idx, 'grossSalary', 'Gaji pokok', 'desktop')}</td>
                                        <td className="px-2 py-2.5">{renderMonthlyInput(idx, 'allowance', 'Tunjangan', 'desktop')}</td>
                                        <td className="px-2 py-2.5">{renderMonthlyInput(idx, 'bonus', 'Bonus / THR', 'desktop')}</td>
                                        <td className="px-2 py-2.5">{renderMonthlyInput(idx, 'withholding', 'Pajak dipotong', 'desktop')}</td>
                                        <td className="px-2 py-2.5 text-center">
                                            <button
                                                type="button"
                                                onClick={() => handleCopyToAll(idx)}
                                                aria-label={`Salin gaji dan tunjangan ${MONTHS[idx]} ke bulan berikutnya`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-blue-700 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:bg-blue-50 active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                                                title="Salin gaji dan tunjangan ke bulan berikutnya"
                                            >
                                                <Copy size={15} strokeWidth={1.7} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="space-y-2.5 md:hidden">
                        {state.monthlyData.map((month, idx) => {
                            const isExpanded = expandedMonth === month.month;
                            const income = month.grossSalary + month.allowance + month.bonus;

                            return (
                                <article key={month.month} className="overflow-hidden rounded-2xl bg-slate-50/80 ring-1 ring-slate-900/5">
                                    <button
                                        type="button"
                                        aria-expanded={isExpanded}
                                        aria-controls={`reconciliation-month-${month.month}`}
                                        onClick={() => setExpandedMonth(isExpanded ? null : month.month)}
                                        className="flex min-h-12 w-full items-center justify-between gap-3 px-3.5 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
                                    >
                                        <span className="flex min-w-0 items-center gap-2.5">
                                            <span className="text-sm font-semibold text-slate-900">{MONTHS[idx]}</span>
                                            <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${idx === currentMonth ? 'bg-blue-100 text-blue-700' : idx < currentMonth ? 'bg-white text-slate-500' : 'bg-amber-50 text-amber-700'}`}>
                                                {idx === currentMonth ? 'Berjalan' : idx < currentMonth ? 'Lewat' : 'Proyeksi'}
                                            </span>
                                        </span>
                                        <ChevronDown size={16} className={`shrink-0 text-slate-500 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${isExpanded ? 'rotate-180' : ''}`} />
                                    </button>
                                    <div className="grid grid-cols-2 gap-3 border-t border-slate-200/60 px-3.5 py-2.5 text-[11px]">
                                        <p>
                                            <span className="block text-slate-500">Penghasilan</span>
                                            <span className="mt-0.5 block font-medium tabular-nums text-slate-800">{formatCurrency(income)}</span>
                                        </p>
                                        <p>
                                            <span className="block text-slate-500">Pajak dipotong</span>
                                            <span className="mt-0.5 block font-medium tabular-nums text-slate-800">{formatCurrency(month.withholding)}</span>
                                        </p>
                                    </div>
                                    <div id={`reconciliation-month-${month.month}`} hidden={!isExpanded} className="border-t border-slate-200/60 p-3.5">
                                        <div className="grid grid-cols-2 gap-3">
                                            {renderMonthlyInput(idx, 'grossSalary', 'Gaji pokok', 'mobile')}
                                            {renderMonthlyInput(idx, 'allowance', 'Tunjangan', 'mobile')}
                                            {renderMonthlyInput(idx, 'bonus', 'Bonus / THR', 'mobile')}
                                            {renderMonthlyInput(idx, 'withholding', 'Pajak dipotong', 'mobile')}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyToAll(idx)}
                                            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold text-blue-700 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-blue-50 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                                        >
                                            <Copy size={14} strokeWidth={1.7} />
                                            Salin gaji & tunjangan ke bulan berikutnya
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>
            <ReportModal
              isOpen={isReportOpen}
              onClose={() => setIsReportOpen(false)}
              title="Rekonsiliasi PPh 21"
              subtitle={`Tahun ${state.year} · Data berjalan s.d. ${MONTHS[currentMonth]}`}
            >
              <ReportTotal
                label={december.decemberTax >= 0 ? 'Estimasi potongan Desember' : 'Estimasi kelebihan potong'}
                value={formatCurrency(Math.abs(december.decemberTax))}
              />
              <ReportSection title="Status wajib pajak">
                <ReportRows
                  rows={[
                    { label: 'Status PTKP', value: `${state.ptkpStatus}/${state.dependents}` },
                    { label: 'Status NPWP', value: state.hasNPWP ? 'Memiliki NPWP' : 'Tidak memiliki NPWP' },
                    {
                      label: 'Pajak dipotong s.d. bulan berjalan',
                      value: formatCurrency(ytd.ytdWithholding),
                    },
                    {
                      label: 'Estimasi pajak seharusnya s.d. bulan berjalan',
                      value: formatCurrency(ytd.ytdActualTax),
                    },
                    {
                      label: 'Selisih pemotongan',
                      value: `${ytd.difference >= 0 ? 'Lebih' : 'Kurang'} ${formatCurrency(Math.abs(ytd.difference))}`,
                    },
                  ]}
                />
              </ReportSection>
              <ReportSection title="Data bulanan">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Bulan</th>
                      <th className="numeric">Gaji</th>
                      <th className="numeric">Tunjangan</th>
                      <th className="numeric">Bonus</th>
                      <th className="numeric">Pajak dipotong</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.monthlyData.map((month, i) => (
                      <tr key={month.month}>
                        <td>{MONTHS[i]}</td>
                        <td className="numeric">{formatCurrency(month.grossSalary)}</td>
                        <td className="numeric">{formatCurrency(month.allowance)}</td>
                        <td className="numeric">{formatCurrency(month.bonus)}</td>
                        <td className="numeric">{formatCurrency(month.withholding)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ReportSection>
              <ReportSection title="Proyeksi akhir tahun">
                <ReportRows
                  rows={[
                    { label: 'Estimasi pajak setahun', value: formatCurrency(december.totalAnnualTax) },
                    {
                      label: 'Sudah dipotong Januari–November',
                      value: formatCurrency(december.jan_nov_withholding),
                    },
                  ]}
                />
              </ReportSection>
              
              <ReportNotes>
                <p>
                  Hasil mengikuti data bulanan dan metode rekonsiliasi pada kalkulator. Proyeksi Desember
                  memakai seluruh input 12 bulan; bulan yang belum diisi dihitung nol.
                </p>
              </ReportNotes>
            </ReportModal>
        </div>
    );
};

export default TaxReconciliation;
