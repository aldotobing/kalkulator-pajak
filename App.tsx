
import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import {
  ChevronRight,
  CalendarDays,
  BookOpen,
  Briefcase,
  Banknote,
  Ship,
  ChevronDown,
  PenTool,
  Siren,
  TrendingUp,
  Percent,
  Building2,
  Gem,
  History,
  Hash,
  Car,
  Home,
  Bitcoin,
  Factory,
  Activity,
  Scale,
  FileText,
  UserMinus,
  FileSignature,
  Twitter,
  Github,
  Heart,
  Target,
  Search
} from './components/Icons';
import CalculatorPPH21 from './components/CalculatorPPH21';
import CalculatorPPH23 from './components/CalculatorPPH23';
import CalculatorFinal from './components/CalculatorFinal';
import CalculatorPPN from './components/CalculatorPPN';
import CalculatorPPNBM from './components/CalculatorPPNBM';
import CalculatorBeaCukai from './components/CalculatorBeaCukai';
import CalculatorNPPN from './components/CalculatorNPPN';
import CalculatorSanksi from './components/CalculatorSanksi';
import CalculatorPKB from './components/CalculatorPKB';
import CalculatorBPHTB from './components/CalculatorBPHTB';
import CalculatorInvestment from './components/CalculatorInvestment';
import CalculatorPPHBadan from './components/CalculatorPPHBadan';
import SimulatorSalary from './components/SimulatorSalary';
import CalculatorComparison from './components/CalculatorComparison';
import TaxCodeFinder from './components/TaxCodeFinder';
import TaxHealthCheck from './components/TaxHealthCheck';
import InvoiceGenerator from './components/InvoiceGenerator';
import CalculatorPesangon from './components/CalculatorPesangon';
import TaxLetterDrafter from './components/TaxLetterDrafter';
import FAQPage from './components/FAQPage';
import HistoryPage from './components/HistoryPage';
import TaxCalendar from './components/TaxCalendar';
import { AIWidget } from './components/AIWidget';
import { SplashScreen } from './components/SplashScreen';
import TaxPlanner from './components/TaxPlanner';
import TaxReconciliation from './components/TaxReconciliation';

const APP_VERSION = '3.5.0';

// Type for Active Tab
type Tab = 'PPH21' | 'PPH23' | 'FINAL' | 'PPN' | 'PPNBM' | 'BEACUKAI' | 'NPPN' | 'SANKSI' | 'SIMULATION' | 'TAX_CODES' | 'PKB' | 'BPHTB' | 'INVESTMENT' | 'PPH_BADAN' | 'TAX_HEALTH' | 'COMPARISON' | 'INVOICE' | 'CALENDAR' | 'FAQ' | 'HISTORY' | 'PESANGON' | 'LETTER_DRAFTER' | 'PLANNING' | 'RECONCILIATION';

type TabDef = {
  id: Tab;
  label: string;
  fullLabel: string;
  shortLabel?: string;
  icon: React.ReactNode;
};

const MAIN_TABS: TabDef[] = [
  { id: 'PPH21', label: 'PPh 21', fullLabel: 'Karyawan & Pribadi', icon: <Briefcase size={18} /> },
  { id: 'NPPN', label: 'Freelancer', fullLabel: 'Pekerja Bebas (Norma)', icon: <PenTool size={18} /> },
  { id: 'SANKSI', label: 'Sanksi', fullLabel: 'Hitung Denda Telat', icon: <Siren size={18} /> },
  { id: 'PPH23', label: 'PPh 23', fullLabel: 'Jasa, Dividen, Royalti', icon: <Building2 size={18} /> },
  { id: 'FINAL', label: 'PPh Final', fullLabel: 'Sewa Tanah & UMKM', icon: <Banknote size={18} /> },
  { id: 'PPNBM', label: 'PPnBM', fullLabel: 'Pajak Barang Mewah', icon: <Gem size={18} /> },
  { id: 'BEACUKAI', label: 'Bea Cukai', fullLabel: 'Impor & Barang Kiriman', icon: <Ship size={18} /> },
];

const MENU_GROUPS: { title: string; items: TabDef[] }[] = [
  {
    title: 'Kalkulator Lainnya',
    items: [
      { id: 'PLANNING', label: 'Perencanaan Pajak', shortLabel: 'Perencanaan', fullLabel: 'Proyeksi & Strategi', icon: <Target size={18} /> },
      { id: 'RECONCILIATION', label: 'Rekonsiliasi PPh 21', shortLabel: 'Rekonsiliasi', fullLabel: 'Tracking Pajak Bulanan', icon: <Activity size={18} /> },
      { id: 'PPH_BADAN', label: 'PPh Badan', fullLabel: 'Pajak Perusahaan (PT/CV)', icon: <Factory size={18} /> },
      { id: 'INVESTMENT', label: 'Pajak Investasi', fullLabel: 'Kripto, Saham, Emas', icon: <Bitcoin size={18} /> },
      { id: 'PPN', label: 'Kalkulator PPN', fullLabel: 'Pajak Pertambahan Nilai', icon: <Percent size={18} /> },
      { id: 'SIMULATION', label: 'Simulasi Gaji', fullLabel: 'Negosiasi Net ke Gross', icon: <TrendingUp size={18} /> },
      { id: 'PKB', label: 'Pajak Kendaraan', fullLabel: 'PKB & SWDKLLJ (STNK)', icon: <Car size={18} /> },
      { id: 'BPHTB', label: 'Pajak Rumah', fullLabel: 'BPHTB & PPh Jual Beli', icon: <Home size={18} /> },
      { id: 'PESANGON', label: 'Pesangon & Pensiun', shortLabel: 'Pesangon', fullLabel: 'Pajak PHK / JHT', icon: <UserMinus size={18} /> },
      { id: 'COMPARISON', label: 'Komparasi Pajak', fullLabel: 'Karyawan vs UMKM', icon: <Scale size={18} /> },
    ],
  },
  {
    title: 'Alat Bantu',
    items: [
      { id: 'LETTER_DRAFTER', label: 'Pembuat Surat', fullLabel: 'AI Drafter SP2DK', icon: <FileSignature size={18} /> },
      { id: 'INVOICE', label: 'Buat Invoice', fullLabel: 'Faktur Pajak Sederhana', icon: <FileText size={18} /> },
      { id: 'TAX_HEALTH', label: 'Cek Risiko Pajak', fullLabel: 'Deteksi SP2DK & Audit', icon: <Activity size={18} /> },
    ],
  },
  {
    title: 'Referensi',
    items: [
      { id: 'TAX_CODES', label: 'Kode Pajak', fullLabel: 'Direktori KAP & KJS', icon: <Hash size={18} /> },
      { id: 'CALENDAR', label: 'Kalender Pajak', fullLabel: 'Deadline & Agenda', icon: <CalendarDays size={18} /> },
      { id: 'HISTORY', label: 'Riwayat', fullLabel: 'Daftar Perhitungan', icon: <History size={18} /> },
      { id: 'FAQ', label: 'Panduan', fullLabel: 'Pusat Edukasi', icon: <BookOpen size={18} /> },
    ],
  },
];

const ALL_TABS = [...MAIN_TABS, ...MENU_GROUPS.flatMap((group) => group.items)];
const MOBILE_MENU_GROUPS = [{ title: 'Kalkulator Utama', items: MAIN_TABS }, ...MENU_GROUPS];
const QUICK_NAV_TAB_IDS: Tab[] = ['PLANNING', 'HISTORY', 'FAQ'];
const QUICK_NAV_LINKS = ALL_TABS.filter((tab) => QUICK_NAV_TAB_IDS.includes(tab.id));
const DESKTOP_MENU_GROUPS = MOBILE_MENU_GROUPS
  .map((group) => ({
    ...group,
    items: group.items.filter((tab) => !QUICK_NAV_TAB_IDS.includes(tab.id)),
  }))
  .filter((group) => group.items.length > 0);

const PAGE_HEADERS: Record<Tab, { title: string; description: string }> = {
  PPH21: {
    title: 'Kalkulator PPh 21 Karyawan',
    description: 'Hitung estimasi PPh 21 karyawan tetap menggunakan metode Tarif Efektif Rata-rata (TER) dan tarif progresif sesuai UU HPP.'
  },
  PPH23: {
    title: 'Kalkulator PPh 23',
    description: 'Hitung potongan pajak atas jasa, sewa harta, dividen, royalti, dan hadiah sesuai tarif Pasal 23.'
  },
  FINAL: {
    title: 'Kalkulator PPh Final',
    description: 'Hitung pajak bersifat final untuk sewa tanah/bangunan, jasa konstruksi, dan UMKM (PP 23).'
  },
  PPN: {
    title: 'Kalkulator PPN',
    description: 'Hitung estimasi Pajak Pertambahan Nilai (PPN) dari Dasar Pengenaan Pajak (DPP), dengan opsi perhitungan inklusif atau eksklusif.'
  },
  PPNBM: {
    title: 'Kalkulator PPnBM',
    description: 'Hitung Pajak Penjualan atas Barang Mewah untuk kendaraan, hunian, dan barang eksklusif lainnya.'
  },
  BEACUKAI: {
    title: 'Kalkulator Bea Cukai & Impor',
    description: 'Estimasi Bea Masuk, PPN, dan PPh Impor untuk barang kiriman luar negeri sesuai PMK 199/2019.'
  },
  NPPN: {
    title: 'Kalkulator Pajak Freelancer',
    description: 'Hitung pajak untuk Dokter, Notaris, Freelancer dan Pekerjaan Bebas menggunakan Norma Penghitungan (NPPN).'
  },
  SANKSI: {
    title: 'Kalkulator Sanksi Pajak',
    description: 'Cek estimasi denda bunga dan sanksi administrasi akibat keterlambatan setor atau lapor pajak.'
  },
  PKB: {
    title: 'Kalkulator Pajak Kendaraan (PKB)',
    description: 'Estimasi pajak kendaraan bermotor (PKB) tahunan, termasuk SWDKLLJ dan Biaya Admin STNK berdasarkan tarif progresif.'
  },
  BPHTB: {
    title: 'Kalkulator Pajak Jual Beli Rumah',
    description: 'Hitung BPHTB untuk pembeli dan PPh Final untuk penjual dalam transaksi properti sesuai nilai NPOPTKP daerah.'
  },
  INVESTMENT: {
    title: 'Kalkulator Pajak Investasi & Aset',
    description: 'Hitung pajak untuk aset Kripto (Bappebti/Non), Saham, Emas Batangan, Obligasi/SBN, dan P2P Lending.'
  },
  PPH_BADAN: {
    title: 'Kalkulator PPh Badan',
    description: 'Hitung PPh Perusahaan (PT/CV) menggunakan skema Final UMKM 0.5% atau Tarif Umum 22% dengan Fasilitas Pasal 31E.'
  },
  TAX_HEALTH: {
    title: 'Cek Risiko Pajak',
    description: 'Simulasi deteksi risiko pemeriksaan pajak (SP2DK) berdasarkan rasio keuangan dan benchmark industri DJP.'
  },
  COMPARISON: {
    title: 'Komparasi Pajak',
    description: 'Bandingkan beban pajak antara Karyawan, Freelancer, dan UMKM untuk menentukan strategi perencanaan pajak terbaik.'
  },
  SIMULATION: {
    title: 'Simulasi Gaji Net ke Gross',
    description: 'Bingung nego gaji? Hitung berapa Gaji Kotor (Gross) yang harus diminta untuk mendapatkan Gaji Bersih (Net) idaman.'
  },
  TAX_CODES: {
    title: 'Direktori Kode Pajak (KAP/KJS)',
    description: 'Cari Kode Akun Pajak (KAP) dan Kode Jenis Setoran (KJS) yang tepat untuk pembuatan ID Billing.'
  },
  CALENDAR: {
    title: 'Kalender Pajak Indonesia',
    description: 'Jangan sampai telat lapor! Cek jadwal jatuh tempo penyetoran dan pelaporan pajak bulan ini.'
  },
  FAQ: {
    title: 'Panduan & FAQ Pajak',
    description: 'Pelajari istilah perpajakan, cara perhitungan, dan dasar hukum dengan bahasa yang mudah dimengerti.'
  },
  HISTORY: {
    title: 'Riwayat Perhitungan',
    description: 'Akses kembali hasil perhitungan yang telah Anda simpan sebelumnya.'
  },
  INVOICE: {
    title: 'Buat Invoice & Faktur',
    description: 'Buat invoice profesional dengan perhitungan pajak otomatis dan unduh sebagai PDF siap cetak.'
  },
  PESANGON: {
    title: 'Kalkulator Pajak Pesangon & Pensiun',
    description: 'Hitung PPh Final atas Uang Pesangon, UPMK, UPH dan Manfaat Pensiun/JHT yang dibayarkan sekaligus.'
  },
  LETTER_DRAFTER: {
    title: 'Pembuat Surat Pajak (AI)',
    description: 'Buat surat resmi perpajakan (Tanggapan SP2DK, Permohonan Angsuran, dll) secara otomatis dengan bahasa birokrasi yang tepat.'
  },
  PLANNING: {
    title: 'Perencanaan Pajak & Proyeksi',
    description: 'Simulasikan proyeksi penghasilan hingga 10 tahun, bandingkan skenario karyawan, freelancer, dan UMKM, lalu tinjau asumsi perhitungannya.'
  },
  RECONCILIATION: {
    title: 'Rekonsiliasi PPh 21 Bulanan',
    description: 'Pantau pemotongan PPh 21 sepanjang tahun, bandingkan TER vs kewajiban Pasal 17, dan proyeksikan penyesuaian Desember untuk menghindari kejutan akhir tahun.'
  },
};

const App: React.FC = () => {
  useEffect(() => {
    // Browser print (including Ctrl+P) uses the same document as the preview.
    const previewBeforePrint = () => {
      if (document.querySelector('.report-dialog[open], .modal-container')) return;
      const trigger = document.querySelector<HTMLButtonElement>('main [data-report-trigger]:not(:disabled)');
      if (trigger) flushSync(() => trigger.click());
    };
    window.addEventListener('beforeprint', previewBeforePrint);
    return () => window.removeEventListener('beforeprint', previewBeforePrint);
  }, []);
  // Check if user has already seen the splash screen in this session
  const [isLoading, setIsLoading] = useState(() => {
    // Only show splash screen on first visit in this browser session
    const hasSeenSplash = sessionStorage.getItem('hasSeenSplash');
    return !hasSeenSplash;
  }); // Splash Screen State
  const [activeTab, setActiveTab] = useState<Tab>('PPH21');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [navSearchTerm, setNavSearchTerm] = useState('');
  const [contextData, setContextData] = useState<string>('');
  const [showNav, setShowNav] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const wasMobileMenuOpen = useRef(false);

  const activeTabDef = ALL_TABS.find((tab) => tab.id === activeTab);
  const isAllToolsActive = DESKTOP_MENU_GROUPS.some((group) => group.items.some((tab) => tab.id === activeTab));
  const normalizedSearch = navSearchTerm.trim().toLowerCase();
  const searchResults = normalizedSearch
    ? ALL_TABS.filter((tab) => {
      const tabText = `${tab.label} ${tab.fullLabel}`.toLowerCase();
      return normalizedSearch.split(/\s+/).every((term) => tabText.includes(term));
    })
    : [];
  const filteredMobileMenuGroups = MOBILE_MENU_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((tab) => !normalizedSearch || searchResults.some((result) => result.id === tab.id)),
    }))
    .filter((group) => group.items.length > 0);

  const navigateToTab = (tab: Tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    setNavSearchTerm('');
  };

  // Reset page position and close menus when switching pages
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMoreMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [activeTab]);

  // Close open navigation menus on outside click or Escape
  useEffect(() => {
    if (!moreMenuOpen && !mobileMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (moreMenuOpen && !moreMenuRef.current?.contains(event.target as Node)) setMoreMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen, mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen && wasMobileMenuOpen.current) mobileMenuButtonRef.current?.focus();
    wasMobileMenuOpen.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  // Map URL params to Tab IDs
  const paramToTab: Record<string, Tab> = {
    'pph21': 'PPH21',
    'pph23': 'PPH23',
    'final': 'FINAL',
    'ppn': 'PPN',
    'ppnbm': 'PPNBM',
    'beacukai': 'BEACUKAI',
    'nppn': 'NPPN',
    'sanksi': 'SANKSI',
    'simulation': 'SIMULATION',
    'tax-codes': 'TAX_CODES',
    'pkb': 'PKB',
    'bphtb': 'BPHTB',
    'investment': 'INVESTMENT',
    'pph-badan': 'PPH_BADAN',
    'tax-health': 'TAX_HEALTH',
    'comparison': 'COMPARISON',
    'invoice': 'INVOICE',
    'calendar': 'CALENDAR',
    'faq': 'FAQ',
    'history': 'HISTORY',
    'pesangon': 'PESANGON',
    'letter-drafter': 'LETTER_DRAFTER',
    'planning': 'PLANNING',
    'reconciliation': 'RECONCILIATION',
  };

  // Read URL parameter on mount to set initial tab
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    if (typeParam && paramToTab[typeParam.toLowerCase()]) {
      const tab = paramToTab[typeParam.toLowerCase()];
      setActiveTab(tab);
    }
    // Mark initial load as complete
    setIsInitialLoad(false);
  }, []);

  // Update URL when tab changes (without reloading) - skip on initial load
  useEffect(() => {
    // Skip URL update on initial load to avoid overwriting the URL param
    if (isInitialLoad) return;

    const tabToParam: Record<Tab, string> = {
      PPH21: 'pph21',
      PPH23: 'pph23',
      FINAL: 'final',
      PPN: 'ppn',
      PPNBM: 'ppnbm',
      BEACUKAI: 'beacukai',
      NPPN: 'nppn',
      SANKSI: 'sanksi',
      SIMULATION: 'simulation',
      TAX_CODES: 'tax-codes',
      PKB: 'pkb',
      BPHTB: 'bphtb',
      INVESTMENT: 'investment',
      PPH_BADAN: 'pph-badan',
      TAX_HEALTH: 'tax-health',
      COMPARISON: 'comparison',
      INVOICE: 'invoice',
      CALENDAR: 'calendar',
      FAQ: 'faq',
      HISTORY: 'history',
      PESANGON: 'pesangon',
      LETTER_DRAFTER: 'letter-drafter',
      PLANNING: 'planning',
      RECONCILIATION: 'reconciliation',
    };

    const currentParam = tabToParam[activeTab];
    const params = new URLSearchParams(window.location.search);
    
    if (currentParam && params.get('type') !== currentParam) {
      params.set('type', currentParam);
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    } else if (!currentParam && params.get('type')) {
      params.delete('type');
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    }
  }, [activeTab]);

  // Lock Body Scroll when Mobile Menu is Open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      setShowNav(true); // Force nav to show when menu opens
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [mobileMenuOpen]);

  // Dynamic SEO: Update document title and meta description based on active tab
  useEffect(() => {
    const meta = PAGE_HEADERS[activeTab];
    const title = `${meta.title} | Kalkulator Pajak Pro`;
    document.title = title;
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', meta.description);
    }

    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) {
      ogDescription.setAttribute('content', meta.description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) {
      twitterTitle.setAttribute('content', title);
    }

    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription) {
      twitterDescription.setAttribute('content', meta.description);
    }
  }, [activeTab]);

  // Handle Scroll to Hide/Show Nav
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      // CRITICAL FIX: If mobile menu is open, strictly ignore scroll events
      // This prevents the navbar from hiding while the user scrolls the menu content
      if (mobileMenuOpen) {
        setShowNav(true);
        return;
      }

      const currentScrollY = window.scrollY;

      // Always show at the very top
      if (currentScrollY < 20) {
        setShowNav(true);
      }
      // Hide when scrolling down and past threshold
      else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowNav(false);
      }
      // Show when scrolling up
      else if (currentScrollY < lastScrollY) {
        setShowNav(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  const renderMobileMenuItem = (tab: TabDef, delayIndex: number) => {
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => navigateToTab(tab.id)}
        aria-current={isActive ? 'page' : undefined}
        style={{ transitionDelay: `${delayIndex * 30}ms` }}
        className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl p-3 text-left transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99] motion-reduce:transition-none ${mobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'
          } ${isActive
            ? 'bg-white/80 text-blue-950 ring-1 ring-blue-200/80 shadow-[0_12px_30px_rgba(37,99,235,0.12),inset_0_1px_0_rgba(255,255,255,0.98)]'
            : 'bg-white/45 text-slate-700 ring-1 ring-white/80 shadow-[0_8px_24px_rgba(41,54,73,0.05),inset_0_1px_0_rgba(255,255,255,0.8)] hover:bg-white/75'
          }`}
      >
        {isActive && <div className="absolute inset-y-3 left-0 w-1 rounded-full bg-blue-500"></div>}

        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isActive
          ? 'bg-blue-100/90 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
          : 'bg-white/65 text-slate-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] group-hover:scale-[1.03] group-hover:text-blue-600'
          }`}>
          {tab.icon}
        </div>

        <div className="flex min-w-0 flex-col">
          <span className={`font-bold text-sm ${isActive ? 'text-blue-900' : 'text-slate-700'}`}>{tab.label}</span>
          <span className="truncate text-xs font-medium text-slate-500">{tab.fullLabel}</span>
        </div>

        {isActive && <ChevronRight size={16} className="ml-auto text-blue-600" />}
      </button>
    );
  };

  const renderMoreMenuItem = (tab: TabDef) => {
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => navigateToTab(tab.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`group flex w-full items-center gap-2.5 rounded-xl p-2.5 text-left transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${isActive
          ? 'bg-white/85 text-blue-950 ring-1 ring-blue-200/80 shadow-[0_8px_24px_rgba(37,99,235,0.10),inset_0_1px_0_rgba(255,255,255,0.98)]'
          : 'text-slate-700 hover:bg-blue-50/70'
          }`}
      >
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105 ${isActive ? 'bg-blue-100 text-blue-700' : 'bg-white/70 text-blue-600'}`}>
          {tab.icon}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-xs leading-tight truncate">{tab.label}</div>
          <div className="mt-0.5 truncate text-[10px] leading-tight text-slate-500">{tab.fullLabel}</div>
        </div>
      </button>
    );
  };

  return (
    <>
      {isLoading && <SplashScreen onFinish={() => {
        sessionStorage.setItem('hasSeenSplash', 'true');
        setIsLoading(false);
      }} />}

      <div className={`min-h-screen font-sans text-slate-900 relative overflow-x-hidden selection:bg-blue-500 selection:text-white ${isLoading ? 'hidden' : 'block animate-enter'}`}>

        {/* Ambient Background */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden no-print">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200/30 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-cyan-200/30 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-slate-200/40 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>

        {/* Floating Navigation */}
        <div className={`fixed top-6 left-0 right-0 z-50 flex justify-center px-4 no-print transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${showNav ? 'translate-y-0' : '-translate-y-32'}`}>

          {/* Navigation Bar */}
          <nav
            aria-label="Navigasi utama"
            className="relative flex w-full max-w-6xl items-center gap-2 rounded-full border border-white/80 bg-[linear-gradient(145deg,rgba(255,255,255,0.92),rgba(255,255,255,0.62)_48%,rgba(255,255,255,0.78))] p-1.5 shadow-[0_16px_44px_rgba(30,41,59,0.12),inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(255,255,255,0.45)] ring-1 ring-white/50 backdrop-blur-2xl md:gap-3"
          >

            {/* Brand - Left */}
            <button
              type="button"
              onClick={() => navigateToTab('PPH21')}
              aria-label="PajakKu Pro — Kalkulator PPh 21"
              className="group relative z-10 flex shrink-0 cursor-pointer select-none pl-3"
            >
              <span className="text-sm font-black tracking-tight text-slate-800 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:text-blue-800 md:text-base">
                PajakKu Pro
              </span>
            </button>

            {/* Search all calculators and tools */}
            <div
              className="relative z-20 hidden min-w-0 flex-1 md:block"
              onBlur={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                  setNavSearchTerm('');
                }
              }}
            >
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={navSearchTerm}
                onChange={(event) => setNavSearchTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && searchResults[0]) {
                    event.preventDefault();
                    navigateToTab(searchResults[0].id);
                  } else if (event.key === 'Escape') {
                    setNavSearchTerm('');
                  }
                }}
                aria-label="Cari kalkulator dan alat"
                aria-autocomplete="list"
                aria-expanded={Boolean(normalizedSearch)}
                aria-controls="desktop-navigation-search-results"
                autoComplete="off"
                placeholder="Cari kalkulator atau alat..."
                className="min-h-11 w-full rounded-full border border-white/80 bg-white/55 py-2.5 pl-10 pr-3 text-sm text-slate-800 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(15,23,42,0.04)] outline-none backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 focus:border-blue-200 focus:bg-white/90 focus:ring-4 focus:ring-blue-500/10"
              />
              {normalizedSearch && (
                <div
                  id="desktop-navigation-search-results"
                  role="group"
                  aria-label="Hasil pencarian navigasi"
                  className="absolute left-0 right-0 top-full mt-2 max-h-[65vh] overflow-y-auto rounded-[1.4rem] border border-white/90 bg-white/95 p-2 shadow-[0_20px_56px_rgba(31,45,61,0.14),inset_0_1px_0_rgba(255,255,255,0.98)]"
                >
                  {searchResults.length > 0 ? searchResults.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => navigateToTab(tab.id)}
                      aria-current={activeTab === tab.id ? 'page' : undefined}
                      className="group flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-px hover:bg-blue-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/80 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.98)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105">{tab.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-800">{tab.label}</span>
                        <span className="block truncate text-xs text-slate-500">{tab.fullLabel}</span>
                      </span>
                      {activeTab === tab.id && <span className="text-xs font-semibold text-blue-700">Dibuka</span>}
                    </button>
                  )) : (
                    <p role="status" className="px-3 py-4 text-sm text-slate-500">Tidak ada kalkulator atau alat yang cocok.</p>
                  )}
                </div>
              )}
            </div>

            {/* Direct links to frequently used sections */}
            <div className="relative z-10 hidden shrink-0 items-center gap-1 lg:flex">
              {QUICK_NAV_LINKS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateToTab(tab.id)}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    activeTab === tab.id
                      ? 'bg-white/75 text-blue-800 shadow-[0_4px_14px_rgba(30,41,59,0.07),inset_0_1px_0_rgba(255,255,255,0.98)]'
                      : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
                  }`}
                >
                  {tab.shortLabel ?? tab.label}
                </button>
              ))}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-3 ml-auto pr-1">
              <span className="max-w-[120px] truncate rounded-full border border-white/85 bg-white/55 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md">
                {activeTabDef?.shortLabel ?? activeTabDef?.label ?? 'Menu'}
              </span>
              <button
                ref={mobileMenuButtonRef}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(!mobileMenuOpen);
                  setNavSearchTerm('');
                }}
                aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-menu"
                className={`group relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/85 bg-white/75 text-slate-800 shadow-[0_8px_24px_rgba(30,41,59,0.12),inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 motion-reduce:transition-none ${mobileMenuOpen ? 'ring-2 ring-blue-200/80' : 'hover:bg-white/95'}`}
              >
                <span className="relative block h-4 w-5" aria-hidden="true">
                  <span className={`absolute left-0 top-[2px] h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${mobileMenuOpen ? 'translate-y-[5px] rotate-45' : ''}`} />
                  <span className={`absolute left-0 top-[7px] h-[1.5px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${mobileMenuOpen ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'}`} />
                  <span className={`absolute left-0 top-[12px] h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${mobileMenuOpen ? '-translate-y-[5px] -rotate-45' : ''}`} />
                </span>
              </button>
            </div>

            {/* All tools menu */}
            <div ref={moreMenuRef} className="relative z-10 ml-auto hidden shrink-0 items-center pr-1 md:flex">
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(!moreMenuOpen);
                  setNavSearchTerm('');
                }}
                aria-label="Semua kalkulator dan alat"
                aria-expanded={moreMenuOpen}
                aria-controls="all-tools-navigation-menu"
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${moreMenuOpen || isAllToolsActive
                  ? 'border-slate-800/70 bg-slate-900/95 text-white shadow-[0_8px_24px_rgba(30,41,59,0.18),inset_0_1px_0_rgba(255,255,255,0.22)]'
                  : 'border-white/85 bg-white/65 text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.98)] hover:bg-white/90'
                  }`}
              >
                <span>Semua alat</span>
                <ChevronDown size={17} className={`transition-transform duration-300 ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown - Grouped Menu */}
              {moreMenuOpen && (
                <div
                  id="all-tools-navigation-menu"
                  aria-label="Semua kalkulator dan alat"
                  className="absolute right-0 top-full z-50 mt-3 max-h-[75vh] w-[34rem] max-w-[calc(100vw-2rem)] origin-top-right overflow-y-auto rounded-[1.6rem] border border-white/90 bg-white/95 p-3 shadow-[0_24px_70px_rgba(31,45,61,0.17),inset_0_1px_0_rgba(255,255,255,0.98)] animate-enter slim-scrollbar"
                >
                  {DESKTOP_MENU_GROUPS.map((group, index) => (
                    <div key={group.title} className={index > 0 ? 'mt-2 border-t border-slate-100 pt-2' : ''}>
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500">{group.title}</div>
                      <div className="grid grid-cols-2 gap-1">
                        {group.items.map(renderMoreMenuItem)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* MOBILE FULLSCREEN MENU OVERLAY */}
        <nav
          id="mobile-navigation-menu"
          aria-label="Navigasi kalkulator"
          aria-hidden={!mobileMenuOpen}
          inert={!mobileMenuOpen}
          className={`fixed inset-0 z-40 bg-white/62 backdrop-blur-3xl transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none md:hidden ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
          {/* Inner scroll container - Pt-32 ensures content starts below floating nav */}
          <div className="h-[100dvh] overflow-y-auto px-4 pb-12 pt-32 overscroll-contain sm:px-6">
            <div className="mx-auto max-w-md space-y-6">
              <div>
                <label htmlFor="mobile-navigation-search" className="mb-2 block text-sm font-semibold text-slate-800">
                  Cari kalkulator atau alat
                </label>
                <div className="relative">
                  <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="mobile-navigation-search"
                    type="search"
                    value={navSearchTerm}
                    onChange={(event) => setNavSearchTerm(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && searchResults[0]) {
                        event.preventDefault();
                        navigateToTab(searchResults[0].id);
                      } else if (event.key === 'Escape') {
                        setNavSearchTerm('');
                      }
                    }}
                    autoComplete="off"
                    placeholder="Contoh: PPh 21, PPN, atau Kode Pajak"
                    className="min-h-12 w-full rounded-2xl border border-white/90 bg-white/70 py-3 pl-11 pr-4 text-sm text-slate-900 shadow-[inset_0_1px_1px_rgba(255,255,255,0.98),inset_0_-1px_2px_rgba(15,23,42,0.04)] outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] placeholder:text-slate-400 focus:border-blue-200 focus:bg-white/90 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <p role="status" aria-live="polite" className="mt-2 text-xs text-slate-500">
                  {normalizedSearch ? `${searchResults.length} alat ditemukan` : `${ALL_TABS.length} kalkulator dan alat`}
                </p>
              </div>

              {filteredMobileMenuGroups.length > 0 ? filteredMobileMenuGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="mb-3 pl-1 text-sm font-semibold text-slate-500">{group.title}</h3>
                  <div className="space-y-2">
                    {group.items.map((tab, idx) => renderMobileMenuItem(tab, idx))}
                  </div>
                </div>
              )) : (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
                  Tidak ada kalkulator atau alat yang cocok.
                </p>
              )}

              <div className="pt-6 text-center">
                <p className="text-xs text-slate-400 font-medium">Versi {APP_VERSION} &bull; PajakKu Pro</p>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="pt-32 px-4 pb-16 relative z-10">
          <div key={activeTab} className="max-w-6xl mx-auto animate-apple-enter will-change-transform">

            {/* Hero Header (Dynamic based on active tab) */}
            <div className="text-center mb-8 md:mb-12 no-print">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2 tracking-tight">
                {PAGE_HEADERS[activeTab].title}
              </h1>
              <p className="text-base text-slate-500 max-w-2xl mx-auto leading-relaxed">
                {PAGE_HEADERS[activeTab].description}
              </p>
            </div>

            {/* Content Renderer */}
            {activeTab === 'PPH21' && <CalculatorPPH21 onContextUpdate={setContextData} />}
            {activeTab === 'PPH23' && <CalculatorPPH23 onContextUpdate={setContextData} />}
            {activeTab === 'FINAL' && <CalculatorFinal onContextUpdate={setContextData} />}
            {activeTab === 'PPN' && <CalculatorPPN onContextUpdate={setContextData} />}
            {activeTab === 'PPNBM' && <CalculatorPPNBM onContextUpdate={setContextData} />}
            {activeTab === 'BEACUKAI' && <CalculatorBeaCukai onContextUpdate={setContextData} />}
            {activeTab === 'NPPN' && <CalculatorNPPN onContextUpdate={setContextData} />}
            {activeTab === 'SANKSI' && <CalculatorSanksi onContextUpdate={setContextData} />}
            {activeTab === 'PKB' && <CalculatorPKB onContextUpdate={setContextData} />}
            {activeTab === 'BPHTB' && <CalculatorBPHTB onContextUpdate={setContextData} />}
            {activeTab === 'INVESTMENT' && <CalculatorInvestment onContextUpdate={setContextData} />}
            {activeTab === 'PPH_BADAN' && <CalculatorPPHBadan onContextUpdate={setContextData} />}
            {activeTab === 'TAX_HEALTH' && <TaxHealthCheck onContextUpdate={setContextData} />}
            {activeTab === 'COMPARISON' && <CalculatorComparison onContextUpdate={setContextData} />}
            {activeTab === 'SIMULATION' && <SimulatorSalary onContextUpdate={setContextData} />}
            {activeTab === 'TAX_CODES' && <TaxCodeFinder />}
            {activeTab === 'INVOICE' && <InvoiceGenerator />}
            {activeTab === 'PESANGON' && <CalculatorPesangon onContextUpdate={setContextData} />}
            {activeTab === 'LETTER_DRAFTER' && <TaxLetterDrafter onContextUpdate={setContextData} />}
            {activeTab === 'PLANNING' && <TaxPlanner />}
            {activeTab === 'RECONCILIATION' && <TaxReconciliation onContextUpdate={setContextData} />}
            {activeTab === 'CALENDAR' && <TaxCalendar />}
            {activeTab === 'FAQ' && <FAQPage />}
            {activeTab === 'HISTORY' && <HistoryPage />}
          </div>
        </main>

        {/* AI Widget */}
        <AIWidget contextData={contextData} />

        {/* Footer */}
        <footer className="relative z-10 mt-4 pb-24 px-4 no-print">
          <div className="max-w-6xl mx-auto border-t border-slate-200/70 pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">

              {/* Branding & Copyright */}
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-black tracking-tight text-slate-800">PajakKu Pro</span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-500 rounded-full">v{APP_VERSION}</span>
                <span className="text-[11px] text-slate-400">© {new Date().getFullYear()} PajakKu Pro</span>
              </div>

              {/* Disclaimer */}
              <p className="text-[11px] text-slate-400 text-center max-w-md leading-relaxed">
                Perhitungan bersifat estimasi. Konsultasikan dengan konsultan pajak atau DJP untuk keputusan resmi.
              </p>

              {/* Creator & Social Links */}
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Heart size={11} className="text-red-400 fill-red-400" />
                  Dibuat oleh <span className="font-semibold text-slate-700">Aldo Tobing</span>
                </span>
                <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
                <a
                  href="https://twitter.com/aldo_tobing"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Twitter @aldo_tobing"
                  aria-label="Twitter @aldo_tobing"
                  className="text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <Twitter size={15} />
                </a>
                <a
                  href="https://github.com/aldotobing"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="GitHub aldotobing"
                  aria-label="GitHub aldotobing"
                  className="text-slate-400 hover:text-slate-800 transition-colors"
                >
                  <Github size={15} />
                </a>
              </div>

            </div>
          </div>
        </footer>

      </div>
    </>
  );
};

export default App;
