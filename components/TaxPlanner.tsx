import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportNotes } from './ReportContent';
import React, { useId, useState } from 'react';
import {
    TrendingUp,
    Scale,
    Target,
    Settings,
    Wallet,
    Activity,
    DollarSign,
    XCircle,
    PlusCircle,
    ChevronDown,
    ArrowRight
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { PPH21_BRACKETS, PTKP_BASE, PTKP_MARRIED, PTKP_PER_CHILD, BIAYA_JABATAN_RATE, MAX_BIAYA_JABATAN_ANNUAL } from '../constants';
import TaxPlannerMethodology from './TaxPlannerMethodology';

// --- Types ---

type PlanTab = 'PROJECTION' | 'SCENARIO' | 'RECOMMENDATION';

interface AdvancedProjectionInput {
    // Income
    monthlySalary: number;
    monthlyAllowance: number;
    annualTHR: number;
    annualBonus: number;

    // Deductions & Settings
    useBPJS: boolean;
    zakat: number;

    // Growth
    salaryGrowthRate: number; // %
    inflationRate: number; // %

    // Tax Status
    ptkpStatus: string;
    hasNPWP: boolean;
}

interface ScenarioInput {
    name: string;
    type: 'EMPLOYEE' | 'FREELANCER' | 'UMKM';
    grossIncome: number; // Annual
    expenses: number; // For Freelancer/UMKM
    ptkpStatus: string;
    useBPJS: boolean;
}

// --- Constants ---
const BPJS_JHT_RATE = 0.02; // 2% Employee
const BPJS_JP_RATE = 0.01; // 1% Employee
const BPJS_JP_CAP = 10042300; // 2024 Cap
const BPJS_KES_RATE = 0.01; // 1% Employee
const BPJS_KES_CAP = 12000000; // Approx Cap

// --- Styles (Matches TaxHealthCheck) ---
const LABEL_STYLE = "block text-sm font-medium text-slate-700 mb-2";
const INPUT_CONTAINER_STYLE = "relative group";
const INPUT_FIELD_STYLE = "w-full pl-12 pr-4 py-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl outline-none transition-colors font-medium text-sm text-slate-900 placeholder:text-slate-400 tabular-nums h-12";
const INPUT_ICON_STYLE = "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm no-print group-focus-within:text-blue-600 transition-colors";
const SELECT_FIELD_STYLE = "w-full pl-4 pr-10 py-3 bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl outline-none transition-colors font-medium text-sm text-slate-900 appearance-none cursor-pointer h-12";

// --- Helper Functions ---

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

const formatNumber = (num: number) => {
    return new Intl.NumberFormat('id-ID').format(num);
};

const calculateAdvancedTax = (input: AdvancedProjectionInput, yearOffset: number = 0) => {
    // Growth Factor
    const growthFactor = Math.pow(1 + input.salaryGrowthRate / 100, yearOffset);

    // Inflated Values
    const monthlySalary = input.monthlySalary * growthFactor;
    const monthlyAllowance = input.monthlyAllowance * growthFactor;
    const annualTHR = input.annualTHR * growthFactor;
    const annualBonus = input.annualBonus * growthFactor; // Bonus usually grows too

    // 1. Gross Income Calculation
    const regularGross = (monthlySalary + monthlyAllowance) * 12;
    const irregularGross = annualTHR + annualBonus;
    const totalGross = regularGross + irregularGross;

    // 2. Deductions (BPJS & Zakat)
    let totalDeductions = 0;
    let bpjsDeduction = 0;

    if (input.useBPJS) {
        // JHT
        const jht = (monthlySalary + monthlyAllowance) * BPJS_JHT_RATE * 12;

        // JP (Capped)
        const jpBase = Math.min(monthlySalary + monthlyAllowance, BPJS_JP_CAP);
        const jp = jpBase * BPJS_JP_RATE * 12;

        // Kesehatan (Capped)
        const kesBase = Math.min(monthlySalary + monthlyAllowance, BPJS_KES_CAP);
        const kes = kesBase * BPJS_KES_RATE * 12;

        bpjsDeduction = jht + jp + kes;
    }

    // Biaya Jabatan
    const biayaJabatan = Math.min(totalGross * BIAYA_JABATAN_RATE, MAX_BIAYA_JABATAN_ANNUAL);

    // Total Reductions
    const totalReductions = biayaJabatan + bpjsDeduction + input.zakat;

    // 3. Net Income (Before PTKP)
    const netIncome = totalGross - totalReductions;

    // 4. PTKP
    let ptkp = PTKP_BASE;
    if (input.ptkpStatus.startsWith('K')) ptkp += PTKP_MARRIED;
    const children = parseInt(input.ptkpStatus.split('/')[1]) || 0;
    ptkp += children * PTKP_PER_CHILD;

    // 5. PKP
    const pkp = Math.max(0, netIncome - ptkp);

    // 6. Tax Calculation
    let tax = 0;
    let remainingPkp = pkp;

    // Bracket 1: 5% up to 60jt
    if (remainingPkp > 0) { const t = Math.min(remainingPkp, 60000000); tax += t * 0.05; remainingPkp -= t; }
    // Bracket 2: 15% up to 250jt
    if (remainingPkp > 0) { const t = Math.min(remainingPkp, 190000000); tax += t * 0.15; remainingPkp -= t; }
    // Bracket 3: 25% up to 500jt
    if (remainingPkp > 0) { const t = Math.min(remainingPkp, 250000000); tax += t * 0.25; remainingPkp -= t; }
    // Bracket 4: 30% up to 5M
    if (remainingPkp > 0) { const t = Math.min(remainingPkp, 4500000000); tax += t * 0.30; remainingPkp -= t; }
    // Bracket 5: 35% > 5M
    if (remainingPkp > 0) { tax += remainingPkp * 0.35; }

    // NPWP Penalty (+20%)
    if (!input.hasNPWP) {
        tax = tax * 1.2;
    }

    const takeHomePay = totalGross - tax - bpjsDeduction - input.zakat; // Nominal cash in hand

    // Real Value (Purchasing Power)
    const inflationFactor = Math.pow(1 + input.inflationRate / 100, yearOffset);
    const realTakeHome = takeHomePay / inflationFactor;

    return {
        gross: totalGross,
        tax,
        bpjs: bpjsDeduction,
        takeHome: takeHomePay,
        realTakeHome,
        biayaJabatan
    };
};

const calculateScenario = (input: ScenarioInput) => {
    let tax = 0;
    let bpjs = 0;
    let net = 0;
    let pkp = 0;

    if (input.type === 'EMPLOYEE') {
        const monthlyGross = input.grossIncome / 12;

        if (input.useBPJS) {
            const jht = monthlyGross * BPJS_JHT_RATE * 12;
            const jp = Math.min(monthlyGross, BPJS_JP_CAP) * BPJS_JP_RATE * 12;
            const kes = Math.min(monthlyGross, BPJS_KES_CAP) * BPJS_KES_RATE * 12;
            bpjs = jht + jp + kes;
        }

        const biayaJabatan = Math.min(input.grossIncome * BIAYA_JABATAN_RATE, MAX_BIAYA_JABATAN_ANNUAL);
        const netIncome = input.grossIncome - biayaJabatan - bpjs;

        let ptkp = PTKP_BASE;
        if (input.ptkpStatus.startsWith('K')) ptkp += PTKP_MARRIED;
        const children = parseInt(input.ptkpStatus.split('/')[1]) || 0;
        ptkp += children * PTKP_PER_CHILD;

        pkp = Math.max(0, netIncome - ptkp);

        let remainingPkp = pkp;
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 60000000); tax += t * 0.05; remainingPkp -= t; }
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 190000000); tax += t * 0.15; remainingPkp -= t; }
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 250000000); tax += t * 0.25; remainingPkp -= t; }
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 4500000000); tax += t * 0.30; remainingPkp -= t; }
        if (remainingPkp > 0) { tax += remainingPkp * 0.35; }

    } else if (input.type === 'FREELANCER') {
        const netIncome = input.grossIncome * 0.5;

        let ptkp = PTKP_BASE;
        if (input.ptkpStatus.startsWith('K')) ptkp += PTKP_MARRIED;
        const children = parseInt(input.ptkpStatus.split('/')[1]) || 0;
        ptkp += children * PTKP_PER_CHILD;

        pkp = Math.max(0, netIncome - ptkp);

        let remainingPkp = pkp;
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 60000000); tax += t * 0.05; remainingPkp -= t; }
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 190000000); tax += t * 0.15; remainingPkp -= t; }
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 250000000); tax += t * 0.25; remainingPkp -= t; }
        if (remainingPkp > 0) { const t = Math.min(remainingPkp, 4500000000); tax += t * 0.30; remainingPkp -= t; }
        if (remainingPkp > 0) { tax += remainingPkp * 0.35; }

        bpjs = 0;

    } else if (input.type === 'UMKM') {
        const threshold = 500000000;
        const taxable = Math.max(0, input.grossIncome - threshold);
        tax = taxable * 0.005;
        bpjs = 0;
    }

    net = input.grossIncome - tax - bpjs - input.expenses;

    return { tax, bpjs, net, pkp };
};

// --- Reusable UI Components ---

type FormInputProps = {
    label: string;
    value: string | number;
    onChange: React.ChangeEventHandler<HTMLInputElement>;
    name: string;
    type?: React.HTMLInputTypeAttribute;
    icon?: React.ReactNode;
    placeholder?: string;
    isCurrency?: boolean;
    inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
};

const FormInput: React.FC<FormInputProps> = ({
    label,
    value,
    onChange,
    name,
    type = "text",
    icon = <DollarSign size={14} />,
    placeholder = "0",
    isCurrency = false,
    inputMode
}) => {
    const fieldId = useId();
    const displayValue = isCurrency ? formatNumber(Number(value) || 0) : value;
    return (
        <div>
            <label htmlFor={fieldId} className={LABEL_STYLE}>{label}</label>
            <div className={INPUT_CONTAINER_STYLE}>
                <span className={INPUT_ICON_STYLE} aria-hidden="true">{icon}</span>
                <input
                    id={fieldId}
                    type={isCurrency ? "text" : type}
                    name={name}
                    value={displayValue}
                    onChange={onChange}
                    className={INPUT_FIELD_STYLE}
                    placeholder={placeholder}
                    inputMode={isCurrency ? "numeric" : inputMode}
                />
            </div>
        </div>
    );
};

type FormSelectProps = {
    label: string;
    value: string;
    onChange: React.ChangeEventHandler<HTMLSelectElement>;
    name: string;
    options: { value: string; label: string }[];
};

const FormSelect: React.FC<FormSelectProps> = ({ label, value, onChange, name, options }) => {
    const fieldId = useId();

    return (
        <div>
            <label htmlFor={fieldId} className={LABEL_STYLE}>{label}</label>
            <div className="relative">
                <select
                    id={fieldId}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className={SELECT_FIELD_STYLE}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500" aria-hidden="true">
                    <ChevronDown size={18} />
                </div>
            </div>
        </div>
    );
};

const TaxPlanner: React.FC = () => {
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<PlanTab>('PROJECTION');

    // Advanced Projection State
    const [advInput, setAdvInput] = useState<AdvancedProjectionInput>({
        monthlySalary: 10000000,
        monthlyAllowance: 0,
        annualTHR: 10000000,
        annualBonus: 0,
        useBPJS: true,
        zakat: 0,
        salaryGrowthRate: 8,
        inflationRate: 4,
        ptkpStatus: 'TK/0',
        hasNPWP: true
    });

    // Scenario State
    const [scenarios, setScenarios] = useState<ScenarioInput[]>([
        { name: 'Karyawan', type: 'EMPLOYEE', grossIncome: 120000000, expenses: 0, ptkpStatus: 'TK/0', useBPJS: true },
        { name: 'Freelancer', type: 'FREELANCER', grossIncome: 120000000, expenses: 0, ptkpStatus: 'TK/0', useBPJS: false },
    ]);

    // --- Handlers ---
    const handleAdvInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type, checked } = (e.target as HTMLInputElement);
        setAdvInput(prev => {
            let newValue: any;
            if (type === 'checkbox') {
                newValue = checked;
            } else if (name === 'ptkpStatus') {
                newValue = value;
            } else if (['salaryGrowthRate', 'inflationRate'].includes(name)) {
                newValue = Number(value.replace(',', '.'));
            } else {
                // Currency fields
                const cleanValue = value.replace(/\./g, '');
                newValue = Number(cleanValue);
                if (isNaN(newValue)) newValue = 0;
            }

            return {
                ...prev,
                [name]: newValue
            };
        });
    };

    const handleScenarioChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type, checked } = (e.target as HTMLInputElement);
        setScenarios(prev => prev.map((scenario, i) => {
            if (i !== index) return scenario;

            let newValue: any;
            if (type === 'checkbox') {
                newValue = checked;
            } else if (['name', 'type', 'ptkpStatus'].includes(name)) {
                newValue = value;
            } else {
                // Currency fields
                const cleanValue = value.replace(/\./g, '');
                newValue = Number(cleanValue);
                if (isNaN(newValue)) newValue = 0;
            }
            return { ...scenario, [name]: newValue };
        }));
    };

    const addScenario = () => {
        setScenarios(prev => [...prev, { name: `Skenario ${prev.length + 1}`, type: 'EMPLOYEE', grossIncome: 100000000, expenses: 0, ptkpStatus: 'TK/0', useBPJS: true }]);
    };

    const removeScenario = (index: number) => {
        setScenarios(prev => prev.filter((_, i) => i !== index));
    };

    // --- Render Functions ---

    const renderProjectionTab = () => {
        const years = 10;
        const projectionData = Array.from({ length: years }, (_, i) => {
            const result = calculateAdvancedTax(advInput, i);
            return {
                year: `Th ${i + 1}`,
                gross: result.gross,
                tax: result.tax,
                takeHome: result.takeHome,
                realTakeHome: result.realTakeHome,
                bpjs: result.bpjs,
                biayaJabatan: result.biayaJabatan
            };
        });

        const currentYearResult = calculateAdvancedTax(advInput, 0);

        return (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(18rem,0.82fr)_minmax(0,1.18fr)]">
                {/* Input Section */}
                <section aria-labelledby="projection-input-heading" className="order-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-1">
                    <div className="mb-7">
                        <p className="mb-2 text-xs font-semibold tracking-wide text-blue-700">01 · ASUMSI</p>
                        <h2 id="projection-input-heading" className="text-xl font-bold tracking-tight text-slate-900">Atur penghasilan</h2>
                        <p className="mt-2 max-w-prose text-sm leading-6 text-slate-600">
                            Ubah asumsi di bawah untuk melihat perkiraan pajak dan penghasilan bersih selama 10 tahun.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {/* Income Group */}
                        <div className="space-y-4">
                            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <Wallet size={16} /> Pemasukan
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
                                <FormInput label="Gaji bulanan" name="monthlySalary" value={advInput.monthlySalary} onChange={handleAdvInputChange} icon="Rp" isCurrency />
                                <FormInput label="Tunjangan bulanan" name="monthlyAllowance" value={advInput.monthlyAllowance} onChange={handleAdvInputChange} icon="Rp" isCurrency />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="THR tahunan" name="annualTHR" value={advInput.annualTHR} onChange={handleAdvInputChange} icon="Rp" isCurrency />
                                    <FormInput label="Bonus tahunan" name="annualBonus" value={advInput.annualBonus} onChange={handleAdvInputChange} icon="Rp" isCurrency />
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-slate-100"></div>

                        {/* Settings Group */}
                        <div className="space-y-4">
                            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <Settings size={16} /> Pengaturan
                            </h3>
                            <div className="grid grid-cols-1 gap-4">
                                <FormSelect
                                    label="Status PTKP"
                                    name="ptkpStatus"
                                    value={advInput.ptkpStatus}
                                    onChange={handleAdvInputChange}
                                    options={[
                                        { value: 'TK/0', label: 'TK/0 - Lajang' },
                                        { value: 'TK/1', label: 'TK/1 - Lajang, 1 Tanggungan' },
                                        { value: 'K/0', label: 'K/0 - Menikah' },
                                        { value: 'K/1', label: 'K/1 - Menikah, 1 Anak' },
                                        { value: 'K/2', label: 'K/2 - Menikah, 2 Anak' },
                                        { value: 'K/3', label: 'K/3 - Menikah, 3 Anak' },
                                    ]}
                                />
                                <FormInput label="Zakat atau sumbangan (tahunan)" name="zakat" value={advInput.zakat} onChange={handleAdvInputChange} icon="Rp" isCurrency />

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300">
                                        <input type="checkbox" name="useBPJS" checked={advInput.useBPJS} onChange={handleAdvInputChange} className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-4 focus:ring-blue-500/15" />
                                        Hitung BPJS
                                    </label>

                                    <label className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300">
                                        <input type="checkbox" name="hasNPWP" checked={advInput.hasNPWP} onChange={handleAdvInputChange} className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-4 focus:ring-blue-500/15" />
                                        Punya NPWP
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="h-px bg-slate-100"></div>

                        {/* Growth Group */}
                        <div className="space-y-4">
                            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <TrendingUp size={16} /> Pertumbuhan tahunan
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <FormInput label="Kenaikan gaji (%)" name="salaryGrowthRate" value={advInput.salaryGrowthRate} onChange={handleAdvInputChange} icon="%" inputMode="decimal" />
                                <FormInput label="Inflasi (%)" name="inflationRate" value={advInput.inflationRate} onChange={handleAdvInputChange} icon="%" inputMode="decimal" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Result Section */}
                <section aria-labelledby="projection-result-heading" className="order-1 min-w-0 space-y-4 lg:order-2">
                    <h2 id="projection-result-heading" className="sr-only">Ringkasan proyeksi pajak dan penghasilan</h2>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                            <p className="text-sm font-medium text-blue-800">Penghasilan bersih · tahun 1</p>
                            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">{formatCurrency(currentYearResult.takeHome)}</p>
                            <p className="mt-1 text-xs text-slate-600">Perkiraan setahun setelah pajak dan iuran.</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5">
                            <p className="text-sm font-medium text-slate-600">Estimasi pajak · tahun 1</p>
                            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950 tabular-nums">{formatCurrency(currentYearResult.tax)}</p>
                            <p className="mt-1 text-xs text-slate-600">
                                Tarif efektif: {currentYearResult.gross > 0 ? ((currentYearResult.tax / currentYearResult.gross) * 100).toFixed(1) : '0.0'}%
                            </p>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                                    <Activity size={17} className="text-blue-600" />
                                    Proyeksi penghasilan
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">Nilai nominal dan daya beli berdasarkan asumsi Anda.</p>
                            </div>
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">10 tahun</span>
                        </div>
                        <div className="h-[320px] sm:h-[360px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorTakeHome" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#475569" stopOpacity={0.16} />
                                        <stop offset="95%" stopColor="#475569" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="year" padding={{ left: 12, right: 12 }} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                                <YAxis hide />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: number) => formatCurrency(value)}
                                />
                                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
                                <Area type="monotone" dataKey="gross" stroke="#94a3b8" strokeWidth={2} fillOpacity={1} fill="url(#colorGross)" name="Bruto" />
                                <Area type="monotone" dataKey="takeHome" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorTakeHome)" name="Bersih nominal" />
                                <Area type="monotone" dataKey="realTakeHome" stroke="#475569" strokeWidth={2} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorReal)" name="Bersih setelah inflasi" />
                            </AreaChart>
                        </ResponsiveContainer>
                        </div>
                    </div>
                </section>
            </div>
        );
    };

    const renderScenarioTab = () => {
        return (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(19rem,0.9fr)_minmax(0,1.1fr)]">
                {/* Inputs */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="mb-2 text-xs font-semibold tracking-wide text-blue-700">02 · PERBANDINGAN</p>
                            <h2 className="text-xl font-bold tracking-tight text-slate-900">Skenario penghasilan</h2>
                            <p className="mt-2 max-w-prose text-sm leading-6 text-slate-600">Sesuaikan jenis pekerjaan dan penghasilan tahunan untuk membandingkan estimasinya.</p>
                        </div>
                        <button
                            type="button"
                            onClick={addScenario}
                            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 active:translate-y-px"
                        >
                            <PlusCircle size={16} /> Tambah skenario
                        </button>
                    </div>

                    <div className="space-y-4">
                        {scenarios.map((scenario, index) => (
                            <article key={index} className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-colors hover:border-slate-300 sm:p-5">
                                <div className="mb-4 flex items-center justify-between gap-3 pr-9">
                                    <h3 className="text-sm font-semibold text-slate-800">{scenario.name || `Skenario ${index + 1}`}</h3>
                                    <span className="text-xs tabular-nums text-slate-500">#{index + 1}</span>
                                </div>
                                {scenarios.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeScenario(index)}
                                        aria-label={`Hapus ${scenario.name || `skenario ${index + 1}`}`}
                                        className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
                                    >
                                        <XCircle size={17} />
                                    </button>
                                )}
                                <div className="space-y-4">
                                    <FormInput
                                        label="Nama skenario"
                                        name="name"
                                        value={scenario.name}
                                        onChange={(e) => handleScenarioChange(index, e)}
                                        type="text"
                                        icon={<Target size={14} />}
                                    />
                                    <FormSelect
                                        label="Tipe pekerjaan"
                                        name="type"
                                        value={scenario.type}
                                        onChange={(e) => handleScenarioChange(index, e)}
                                        options={[
                                            { value: 'EMPLOYEE', label: 'Karyawan' },
                                            { value: 'FREELANCER', label: 'Freelancer (Norma)' },
                                            { value: 'UMKM', label: 'UMKM (PP 23)' },
                                        ]}
                                    />
                                    <FormInput
                                        label="Penghasilan bruto (tahunan)"
                                        name="grossIncome"
                                        value={scenario.grossIncome}
                                        onChange={(e) => handleScenarioChange(index, e)}
                                        icon="Rp"
                                        isCurrency
                                    />
                                    {scenario.type !== 'EMPLOYEE' && (
                                        <FormInput
                                            label="Pengeluaran usaha (tahunan)"
                                            name="expenses"
                                            value={scenario.expenses}
                                            onChange={(e) => handleScenarioChange(index, e)}
                                            icon="Rp"
                                            isCurrency
                                        />
                                    )}
                                    <FormSelect
                                        label="Status PTKP"
                                        name="ptkpStatus"
                                        value={scenario.ptkpStatus}
                                        onChange={(e) => handleScenarioChange(index, e)}
                                        options={[
                                            { value: 'TK/0', label: 'TK/0' },
                                            { value: 'K/0', label: 'K/0' },
                                            { value: 'K/1', label: 'K/1' },
                                            { value: 'K/2', label: 'K/2' },
                                            { value: 'K/3', label: 'K/3' },
                                        ]}
                                    />
                                    {scenario.type === 'EMPLOYEE' && (
                                        <label className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
                                            <input type="checkbox" name="useBPJS" checked={scenario.useBPJS} onChange={(e) => handleScenarioChange(index, e)} className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-4 focus:ring-blue-500/15" />
                                            Hitung BPJS
                                        </label>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Comparison Results */}
                <section className="min-w-0 space-y-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                        <div className="mb-4">
                            <p className="mb-2 text-xs font-semibold tracking-wide text-blue-700">HASIL ESTIMASI</p>
                            <h2 className="text-xl font-bold tracking-tight text-slate-900">Perbandingan tahunan</h2>
                            <p className="mt-2 text-sm text-slate-600">Pajak, BPJS, dan penghasilan bersih untuk setiap skenario.</p>
                        </div>

                    {/* Chart */}
                    <div className="h-[300px] w-full" role="img" aria-label="Grafik perbandingan estimasi pajak, BPJS, dan penghasilan bersih">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={scenarios.map(s => ({
                                    name: s.name,
                                    ...calculateScenario(s)
                                }))}
                                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                                barSize={60}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
                                <YAxis hide />
                                <Tooltip
                                    cursor={{ fill: '#f1f5f9' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value: number) => formatCurrency(value)}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px' }} />
                                <Bar dataKey="tax" fill="#64748b" name="Pajak" stackId="a" radius={[0, 0, 4, 4]} />
                                <Bar dataKey="bpjs" fill="#bfdbfe" name="BPJS" stackId="a" />
                                <Bar dataKey="net" fill="#2563eb" name="Penghasilan bersih" stackId="a" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    </div>

                    {/* Detailed Table */}
                    <div role="region" aria-label="Tabel hasil perbandingan skenario" tabIndex={0} className="overflow-x-auto rounded-2xl border border-slate-200 bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20">
                        <table className="min-w-[680px] w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">Skenario</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">Bruto</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">Pajak</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">Bersih</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {scenarios.map((scenario, index) => {
                                    const result = calculateScenario(scenario);
                                    return (
                                        <tr key={index} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-slate-900">{scenario.name || `Skenario ${index + 1}`}</div>
                                                <div className="text-xs text-slate-500">
                                                    {scenario.type === 'EMPLOYEE' ? 'Karyawan' : scenario.type === 'FREELANCER' ? 'Freelancer' : 'UMKM'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium text-slate-700 tabular-nums">
                                                {formatCurrency(scenario.grossIncome)}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-medium text-slate-700 tabular-nums">
                                                {formatCurrency(result.tax)}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-semibold text-blue-700 tabular-nums">
                                                {formatCurrency(result.net)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        );
    };

    const renderRecommendationTab = () => {
        const rankedScenarios = scenarios
            .map((scenario) => ({ scenario, result: calculateScenario(scenario) }))
            .sort((a, b) => b.result.net - a.result.net);
        const leadingScenario = rankedScenarios[0];
        const scenarioTypeLabel = leadingScenario.scenario.type === 'EMPLOYEE'
            ? 'Karyawan'
            : leadingScenario.scenario.type === 'FREELANCER'
                ? 'Freelancer'
                : 'UMKM';

        return (
            <div className="space-y-5">
                <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
                    <div className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
                    <div className="relative grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                        <div>
                            <p className="mb-3 text-xs font-semibold tracking-wide text-blue-200">RINGKASAN SKENARIO</p>
                            <h2 className="max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">Nilai bersih tertinggi di skenario saat ini</h2>
                            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                                Ini hanya perbandingan angka yang Anda masukkan, bukan rekomendasi untuk mengubah status pekerjaan atau bentuk usaha.
                            </p>
                        </div>
                        <div className="min-w-52 rounded-xl border border-white/10 bg-white/5 p-4">
                            <p className="text-sm text-slate-300">{leadingScenario.scenario.name || scenarioTypeLabel}</p>
                            <p className="mt-2 text-2xl font-bold tabular-nums">{formatCurrency(leadingScenario.result.net)}</p>
                            <p className="mt-1 text-xs text-slate-400">Estimasi bersih setahun · {scenarioTypeLabel}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveTab('SCENARIO')}
                        className="relative mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30 active:translate-y-px"
                    >
                        Tinjau perbandingan <ArrowRight size={16} />
                    </button>
                </section>

                <section aria-labelledby="next-steps-heading">
                    <div className="mb-4">
                        <p className="mb-1 text-xs font-semibold tracking-wide text-blue-700">LANGKAH BERIKUTNYA</p>
                        <h3 id="next-steps-heading" className="text-lg font-bold tracking-tight text-slate-900">Uji asumsi sebelum mengambil keputusan</h3>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            <div className="flex items-start gap-4">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                    <Scale size={19} />
                                </span>
                                <div>
                                    <h4 className="font-semibold text-slate-900">Bandingkan sumber penghasilan</h4>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">Periksa kembali penghasilan bruto, biaya usaha, status PTKP, dan iuran yang berlaku untuk tiap skenario.</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab('SCENARIO')}
                                className="mt-5 inline-flex min-h-10 items-center gap-2 self-start rounded-lg px-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
                            >
                                Buka komparasi <ArrowRight size={15} />
                            </button>
                        </article>

                        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            <div className="flex items-start gap-4">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                    <TrendingUp size={19} />
                                </span>
                                <div>
                                    <h4 className="font-semibold text-slate-900">Uji kenaikan gaji dan inflasi</h4>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">Gunakan proyeksi untuk melihat bagaimana asumsi pertumbuhan mengubah penghasilan nominal dan daya beli.</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab('PROJECTION')}
                                className="mt-5 inline-flex min-h-10 items-center gap-2 self-start rounded-lg px-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
                            >
                                Buka proyeksi <ArrowRight size={15} />
                            </button>
                        </article>
                    </div>
                </section>

                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-600">
                    Hasil bersifat estimasi dan mengikuti asumsi simulator. Verifikasi peraturan dan kondisi pajak Anda sebelum mengambil keputusan.
                </p>
            </div>
        );
    };

    return (
        <div className="mx-auto max-w-7xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">Pilih alat, masukkan asumsi, lalu tinjau estimasi Anda.</p>
                {activeTab !== 'RECOMMENDATION' && (
                    <button
                        type="button"
                        data-report-trigger
                        onClick={() => setIsReportOpen(true)}
                        className="report-button report-button-secondary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
                    >
                        Pratinjau laporan
                    </button>
                )}
            </div>

            <nav aria-label="Alat perencanaan pajak" className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-slate-100/80 p-2 sm:grid-cols-3">
                {([
                    { id: 'PROJECTION', step: '01', label: 'Proyeksi', description: 'Lihat perubahan 10 tahun', icon: <TrendingUp size={18} /> },
                    { id: 'SCENARIO', step: '02', label: 'Komparasi', description: 'Bandingkan pilihan', icon: <Scale size={18} /> },
                    { id: 'RECOMMENDATION', step: '03', label: 'Ringkasan', description: 'Tinjau hasil & langkah', icon: <Target size={18} /> },
                ] as const).map((tab) => {
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            aria-pressed={isActive}
                            aria-controls="planner-content"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex min-h-[76px] items-center gap-3 rounded-xl px-3 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 active:translate-y-px sm:px-4 ${isActive
                                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                                }`}
                        >
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isActive ? 'bg-blue-50 text-blue-700' : 'bg-white text-slate-500'}`}>
                                {tab.icon}
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-semibold">{tab.label}</span>
                                <span className={`mt-0.5 block text-xs ${isActive ? 'text-slate-600' : 'text-slate-500'}`}>{tab.description}</span>
                            </span>
                            <span className="ml-auto hidden text-xs font-medium tabular-nums text-slate-400 sm:inline">{tab.step}</span>
                        </button>
                    );
                })}
            </nav>

            <div id="planner-content" className="min-h-[400px] animate-enter">
                {activeTab === 'PROJECTION' && renderProjectionTab()}
                {activeTab === 'SCENARIO' && renderScenarioTab()}
                {activeTab === 'RECOMMENDATION' && renderRecommendationTab()}
            </div>

            {/* Methodology Explanation */}
            <TaxPlannerMethodology />
            <ReportModal
              isOpen={isReportOpen}
              onClose={() => setIsReportOpen(false)}
              title={
                activeTab === 'SCENARIO'
                  ? 'Perbandingan skenario penghasilan'
                  : 'Proyeksi penghasilan 10 tahun'
              }
              subtitle="Perencanaan pajak berdasarkan asumsi yang dimasukkan"
            >
              {activeTab === 'SCENARIO' ? (
                <>
                  {scenarios.map((scenario, index) => {
                    const result = calculateScenario(scenario);
                    return (
                      <ReportSection key={index} title={scenario.name}>
                        <ReportRows
                          rows={[
                            {
                              label: 'Jenis penghasilan',
                              value:
                                scenario.type === 'EMPLOYEE'
                                  ? 'Karyawan'
                                  : scenario.type === 'FREELANCER'
                                    ? 'Freelancer'
                                    : 'UMKM',
                            },
                            {
                              label: 'Penghasilan bruto setahun',
                              value: formatCurrency(scenario.grossIncome),
                            },
                            { label: 'Pengeluaran setahun', value: formatCurrency(scenario.expenses) },
                            { label: 'Status PTKP', value: scenario.ptkpStatus },
                            {
                              label: 'BPJS',
                              value: scenario.useBPJS ? 'Diperhitungkan' : 'Tidak diperhitungkan',
                            },
                            { label: 'Estimasi pajak setahun', value: formatCurrency(result.tax) },
                            { label: 'Estimasi BPJS setahun', value: formatCurrency(result.bpjs) },
                            { label: 'Penghasilan bersih setahun', value: formatCurrency(result.net) },
                          ]}
                        />
                      </ReportSection>
                    );
                  })}
                </>
              ) : (
                <>
                  <ReportSection title="Asumsi proyeksi">
                    <ReportRows
                      rows={[
                        {
                          label: 'Gaji pokok per bulan (tahun pertama)',
                          value: formatCurrency(advInput.monthlySalary),
                        },
                        { label: 'Tunjangan per bulan', value: formatCurrency(advInput.monthlyAllowance) },
                        {
                          label: 'THR / bonus per tahun',
                          value: formatCurrency(advInput.annualTHR + advInput.annualBonus),
                        },
                        {
                          label: 'Pertumbuhan gaji / inflasi per tahun',
                          value: `${advInput.salaryGrowthRate}% / ${advInput.inflationRate}%`,
                        },
                        {
                          label: 'Status PTKP / NPWP',
                          value: `${advInput.ptkpStatus} / ${advInput.hasNPWP ? 'Ada NPWP' : 'Tanpa NPWP'}`,
                        },
                        {
                          label: 'BPJS',
                          value: advInput.useBPJS ? 'Diperhitungkan' : 'Tidak diperhitungkan',
                        },
                        { label: 'Zakat / sumbangan per tahun', value: formatCurrency(advInput.zakat) },
                      ]}
                    />
                  </ReportSection>
                  <ReportSection title="Proyeksi tahunan">
                    <table className="report-table">
                      <thead>
                        <tr>
                          <th>Tahun</th>
                          <th className="numeric">Bruto</th>
                          <th className="numeric">Pajak</th>
                          <th className="numeric">Bersih</th>
                          <th className="numeric">Nilai riil bersih</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: 10 }, (_, i) => {
                          const result = calculateAdvancedTax(advInput, i);
                          return (
                            <tr key={i}>
                              <td>{i + 1}</td>
                              <td className="numeric">{formatCurrency(result.gross)}</td>
                              <td className="numeric">{formatCurrency(result.tax)}</td>
                              <td className="numeric">{formatCurrency(result.takeHome)}</td>
                              <td className="numeric">{formatCurrency(result.realTakeHome)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </ReportSection>
                </>
              )}
              <ReportNotes>
                <p>
                  Seluruh angka hasil merupakan nilai tahunan. Nilai riil memperhitungkan asumsi inflasi.
                  Proyeksi menggunakan metode dan tarif tetap pada kalkulator, sehingga hasil aktual dapat
                  berubah.
                </p>
              </ReportNotes>
            </ReportModal>
        </div>
    );
};

export default TaxPlanner;
