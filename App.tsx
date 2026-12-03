
import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import {
  Menu,
  X,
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
  Target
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

const PAGE_HEADERS: Record<Tab, { title: string; description: string }> = {
  PPH21: {
    title: 'Kalkulator PPh 21 Karyawan',
    description: 'Hitung estimasi pajak penghasilan (PPh 21) karyawan tetap dengan metode terbaru TER 2024 dan tarif progresif UU HPP.'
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
    description: 'Hitung Pajak Pertambahan Nilai (PPN) 11% dari Dasar Pengenaan Pajak (DPP).'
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
    description: 'Buat invoice profesional secara instan dengan perhitungan otomatis PPN 11% dan PPh 23. Download sebagai PDF siap cetak.'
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
    title: 'Perencanaan Pajak Strategis',
    description: 'Simulasikan proyeksi keuangan 5 tahun ke depan, bandingkan skema pajak, dan dapatkan rekomendasi strategi penghematan pajak.'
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
  const [contextData, setContextData] = useState<string>('');
  const [showNav, setShowNav] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  const activeTabDef = ALL_TABS.find((tab) => tab.id === activeTab);
  const isMoreTabActive = !MAIN_TABS.some((tab) => tab.id === activeTab);

  // Reset page position and close menus when switching pages
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMoreMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [activeTab]);

  // Close the overflow menu on outside click or Escape
  useEffect(() => {
    if (!moreMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!moreMenuRef.current?.contains(event.target as Node)) setMoreMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreMenuOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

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
    const tabMeta: Record<string, { title: string; description: string }> = {
      PPH21: {
        title: 'Kalkulator PPh 21 Karyawan 2025 - Hitung Pajak Penghasilan',
        description: 'Hitung PPh 21 karyawan sesuai tarif TER 2025. Akurat dengan PTKP, BPJS, biaya jabatan. Gratis dan profesional.'
      },
      NPPN: {
        title: 'Kalkulator Pajak Freelancer NPPN 2025 - Pekerja Bebas',
        description: 'Hitung pajak freelancer dengan NPPN (Norma Penghitungan Penghasilan Neto). Untuk dokter, pengacara, konsultan, dan profesi lainnya.'
      },
      SANKSI: {
        title: 'Kalkulator Sanksi Pajak - Denda Telat Bayar & Lapor SPT',
        description: 'Hitung denda sanksi pajak telat bayar dan telat lapor. Bunga 2% per bulan, denda SKPKB, dan sanksi administrasi lainnya.'
      },
      PPH23: {
        title: 'Kalkulator PPh 23 - Jasa, Dividen, Royalti, Sewa',
        description: 'Hitung PPh 23 untuk jasa, dividen, royalti, hadiah, dan sewa harta. Tarif 2% dan 15% sesuai jenis penghasilan.'
      },
      FINAL: {
        title: 'Kalkulator PPh Final - UMKM, Sewa Tanah, Bangunan',
        description: 'Hitung PPh Final UMKM 0.5%, sewa tanah/bangunan 10%, dan PPh final lainnya. Sesuai PP 23/2018 dan peraturan terbaru.'
      },
      PPNBM: {
        title: 'Kalkulator PPNBM - Pajak Barang Mewah 2025',
        description: 'Hitung PPNBM untuk mobil mewah, apartemen, yacht, dan barang mewah lainnya. Tarif 10% hingga 95%.'
      },
      BEACUKAI: {
        title: 'Kalkulator Bea Cukai - Pajak Impor Barang Kiriman',
        description: 'Hitung bea masuk, PPN impor, dan PPh impor untuk barang kiriman dan impor umum. Threshold $3 USD, tarif BM dan PPh sesuai kategori.'
      },
      PLANNING: {
        title: 'Perencanaan Pajak - Proyeksi & Strategi Pajak 2025',
        description: 'Rencanakan pajak tahunan dengan proyeksi penghasilan dan optimasi PTKP. Strategi pajak efisien untuk karyawan dan bisnis.'
      },
      RECONCILIATION: {
        title: 'Rekonsiliasi PPh 21 - Tracking Pajak Bulanan',
        description: 'Lakukan rekonsiliasi PPh 21 bulanan. Tracking perbedaan pajak komersial dan fiskal untuk SPT Tahunan.'
      },
      LETTER_DRAFTER: {
        title: 'Pembuat Surat Pajak AI - SP2DK, Permohonan, Keberatan',
        description: 'Buat surat pajak profesional dengan AI. SP2DK, surat permohonan, keberatan, dan korespondensi DJP lainnya.'
      },
      INVOICE: {
        title: 'Buat Invoice & Faktur Pajak - Generator Invoice',
        description: 'Generate invoice dan faktur pajak sederhana untuk freelancer dan UMKM. Template profesional siap pakai.'
      },
      PESANGON: {
        title: 'Kalkulator Pesangon & Pensiun - PPh Final PHK',
        description: 'Hitung pajak pesangon PHK dan manfaat pensiun dengan tarif PPh final. Sesuai PP 68/2009.'
      },
      TAX_HEALTH: {
        title: 'Cek Risiko Pajak - Deteksi SP2DK & Audit',
        description: 'Analisis risiko pajak dengan benchmark industri. Deteksi potensi SP2DK dan audit dari DJP.'
      },
      COMPARISON: {
        title: 'Komparasi Pajak - Karyawan vs UMKM vs Freelancer',
        description: 'Bandingkan beban pajak sebagai karyawan, UMKM, dan freelancer. Pilih status pajak paling efisien.'
      },
      PPH_BADAN: {
        title: 'Kalkulator PPh Badan - Pajak Perusahaan PT/CV 2025',
        description: 'Hitung PPh badan untuk perusahaan. Tarif UMKM 0.5%, normal 22%, dan fasilitas 50% untuk peredaran bruto tertentu.'
      },
      INVESTMENT: {
        title: 'Kalkulator Pajak Investasi - Kripto, Saham, Emas, Obligasi',
        description: 'Hitung pajak investasi kripto, saham, emas, obligasi, dan P2P lending. Tarif PPh final dan PPN sesuai jenis investasi.'
      },
      PPN: {
        title: 'Kalkulator PPN 11% - Pajak Pertambahan Nilai',
        description: 'Hitung PPN 11% untuk barang dan jasa kena pajak. Kalkulator PPN inklusif dan eksklusif.'
      },
      PKB: {
        title: 'Kalkulator Pajak Kendaraan - PKB & SWDKLLJ STNK',
        description: 'Hitung pajak kendaraan bermotor (PKB) dan SWDKLLJ untuk mobil dan motor. Semua provinsi: DKI, Jabar, Jateng, Jatim, Banten, Bali.'
      },
      BPHTB: {
        title: 'Kalkulator BPHTB - Pajak Jual Beli Rumah & Tanah',
        description: 'Hitung BPHTB 5% dan PPh final 2.5% untuk jual beli properti. NPOPTKP sesuai daerah.'
      },
      SIMULATION: {
        title: 'Simulasi Gaji - Negosiasi Gross to Net Salary',
        description: 'Simulasi gaji gross ke net dan sebaliknya. Perbandingan take home pay dengan berbagai skema pajak.'
      },
      TAX_CODES: {
        title: 'Kode Pajak KAP & KJS - Direktori Kode Jenis Pajak',
        description: 'Cari kode KAP dan KJS untuk pembayaran pajak. PPh 21, PPh 23, PPN, dan kode pajak lainnya.'
      },
      CALENDAR: {
        title: 'Kalender Pajak 2025 - Jadwal Lapor & Bayar SPT',
        description: 'Kalender perpajakan Indonesia 2025. Jadwal batas waktu lapor dan bayar SPT Masa dan Tahunan.'
      },
      FAQ: {
        title: 'FAQ Pajak - Pertanyaan Umum Perpajakan Indonesia',
        description: 'Jawaban pertanyaan umum tentang PPh 21, PPN, NPWP, SPT, dan perpajakan Indonesia lainnya.'
      },
      HISTORY: {
        title: 'Riwayat Perhitungan - History Kalkulator Pajak',
        description: 'Lihat riwayat perhitungan pajak Anda. Simpan dan ekspor history kalkulator.'
      }
    };

    const meta = tabMeta[activeTab] || {
      title: 'Kalkulator Pajak Pro 2025 - Hitung PPh 21, Freelancer, Impor & Lainnya',
      description: 'Kalkulator pajak terlengkap & profesional di Indonesia. Hitung PPh 21, PPh 23, PPN, Bea Cukai, dan lainnya dengan akurat.'
    };

    document.title = meta.title;
    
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
      ogTitle.setAttribute('content', meta.title);
    }

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) {
      twitterTitle.setAttribute('content', meta.title);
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
        onClick={() => {
          setActiveTab(tab.id);
          setMobileMenuOpen(false);
        }}
        style={{ transitionDelay: `${delayIndex * 30}ms` }}
        className={`w-full flex items-center gap-4 p-3 rounded-2xl text-left transition-all duration-500 transform ${mobileMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
          } ${isActive
            ? 'bg-blue-50 text-blue-900 shadow-sm ring-1 ring-blue-100'
            : 'text-slate-600 hover:bg-slate-50'
          } group relative overflow-hidden`}
      >
        {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>}

        <div className={`p-2.5 rounded-xl shrink-0 transition-colors ${isActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-blue-500 group-hover:shadow-sm'}`}>
          {tab.icon}
        </div>

        <div className="flex flex-col">
          <span className={`font-bold text-sm ${isActive ? 'text-blue-900' : 'text-slate-700'}`}>{tab.label}</span>
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">{tab.fullLabel}</span>
        </div>

        {isActive && <ChevronRight size={16} className="ml-auto text-blue-500" />}
      </button>
    );
  };

  const renderMoreMenuItem = (tab: TabDef) => {
    const isActive = activeTab === tab.id;
    return (
      <button
        key={tab.id}
        onClick={() => {
          setActiveTab(tab.id);
          setMoreMenuOpen(false);
        }}
        className={`flex items-center gap-2.5 w-full p-2.5 rounded-xl text-left transition-colors ${isActive
          ? 'bg-blue-600 text-white'
          : 'text-slate-700 hover:bg-slate-50'
          }`}
      >
        <div className={`p-2 rounded-lg shrink-0 ${isActive ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-600'}`}>
          {tab.icon}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-xs leading-tight truncate">{tab.label}</div>
          <div className={`text-[10px] leading-tight mt-0.5 truncate ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>{tab.fullLabel}</div>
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
        <div className={`fixed top-6 left-0 right-0 z-50 flex justify-center px-4 no-print transition-all duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${showNav ? 'translate-y-0' : '-translate-y-32'}`}>

          {/* Navigation Bar */}
          <nav className="relative flex items-center justify-between p-1.5 gap-3 md:gap-5 max-w-6xl w-full rounded-2xl border border-slate-200/70 bg-white/90 backdrop-blur-xl shadow-lg shadow-slate-900/5">

            {/* Brand - Left */}
            <button
              type="button"
              onClick={() => setActiveTab('PPH21')}
              aria-label="PajakKu Pro — Kalkulator PPh 21"
              className="flex md:hidden lg:block flex-shrink-0 cursor-pointer select-none group pl-4 relative z-10"
            >
              <span className="text-sm md:text-lg font-black tracking-tight text-slate-800 group-hover:opacity-80 transition-opacity">
                PajakKu Pro
              </span>
            </button>

            {/* Desktop Tabs - Segmented Control */}
            <div className="hidden md:flex flex-1 justify-center min-w-0 px-2 relative z-10">
              <div className="flex items-center bg-slate-100 rounded-full p-1.5 border border-slate-200/70 overflow-x-auto slim-scrollbar max-w-full gap-1">
                {MAIN_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative h-10 px-3 rounded-full text-xs lg:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 leading-none ${activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                      }`}
                  >
                    <span className="shrink-0 hidden lg:block">{tab.icon}</span>
                    <span className="pt-0.5">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-3 ml-auto pr-2">
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 truncate max-w-[120px]">
                {activeTabDef?.shortLabel ?? activeTabDef?.label ?? 'Menu'}
              </span>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                className={`p-3 rounded-full transition-all duration-300 shadow-lg ${mobileMenuOpen ? 'bg-slate-100 text-slate-900 rotate-90' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>

            {/* Right Action (Menu Lain) */}
            <div ref={moreMenuRef} className="hidden md:flex items-center shrink-0 ml-auto md:ml-0 relative pr-1">
              <button
                onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                aria-label="Menu lainnya"
                aria-expanded={moreMenuOpen}
                className={`w-11 h-11 rounded-full transition-colors flex items-center justify-center border ${moreMenuOpen || isMoreTabActive
                  ? 'bg-slate-900 text-white border-slate-700 shadow-md shadow-slate-900/20'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm'
                  }`}
              >
                <ChevronDown size={20} className={`transition-transform duration-300 ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown - Grouped Menu */}
              {moreMenuOpen && (
                <div className="absolute top-full right-0 mt-4 w-[30rem] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/70 p-2 animate-enter origin-top-right z-50 max-h-[80vh] overflow-y-auto slim-scrollbar">
                  {MENU_GROUPS.map((group, index) => (
                    <div key={group.title} className={index > 0 ? 'mt-2 border-t border-slate-100 pt-2' : ''}>
                      <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{group.title}</div>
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
        <div className={`fixed inset-0 z-40 bg-white/95 backdrop-blur-3xl transition-all duration-500 md:hidden ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          {/* Inner scroll container - Pt-32 ensures content starts below floating nav */}
          <div className="h-[100dvh] overflow-y-auto pt-32 pb-40 px-6 overscroll-contain">
            <div className="max-w-md mx-auto space-y-6">
              {[{ title: 'Kalkulator Utama', items: MAIN_TABS }, ...MENU_GROUPS].map((group) => (
                <div key={group.title}>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">{group.title}</h3>
                  <div className="space-y-2">
                    {group.items.map((tab, idx) => renderMobileMenuItem(tab, idx))}
                  </div>
                </div>
              ))}

              <div className="pt-6 text-center">
                <p className="text-xs text-slate-400 font-medium">Versi {APP_VERSION} &bull; PajakKu Pro</p>
              </div>
            </div>
          </div>
        </div>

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
