
import React, { useState } from 'react';
import {
  ChevronDown,
  Info,
  ArrowRight,
  Briefcase,
  Percent,
  Gem,
  User,
  Ship,
  PenTool,
  Car,
  Home,
  Bitcoin,
  Factory,
  Building2,
  UserMinus,
  ShieldCheck
} from './Icons';

interface FAQItem {
  id: string;
  title: string;
  category: string;
  icon: React.ReactNode;
  eli5: string; // Explain like I'm 5
  howItWorks: string; // The mechanism
  formula: string; // The math
  legalBasis: string; // UU
  officialLink: string;
}

const CATEGORIES = [
  'Pajak Karyawan',
  'Pajak Usaha & Profesi',
  'Pajak Konsumsi & Impor',
  'Pajak Aset & Properti'
];

const faqData: FAQItem[] = [
  {
    id: 'biaya_jabatan',
    title: 'Biaya Jabatan',
    category: 'Pajak Karyawan',
    icon: <Briefcase size={20} />,
    eli5: "Bayangkan ini adalah 'ongkos lelah' atau biaya operasionalmu untuk bekerja. Pemerintah tahu bekerja itu butuh modal (transport, baju kerja, makan siang), jadi mereka memberi diskon pajak otomatis sebesar 5% dari gaji kotor. Kamu tidak perlu kumpulkan bon atau kwitansi, potongan ini otomatis diberikan kepada semua karyawan tetap.",
    howItWorks: "Biaya Jabatan adalah pengurang penghasilan bruto. Jadi sebelum gajimu dihitung pajaknya, dikurangi dulu dengan biaya ini. Syaratnya: kamu harus status karyawan tetap.",
    formula: "5% × Gaji Bruto (Maksimal Rp500.000/bulan atau Rp6.000.000/tahun)",
    legalBasis: "UU PPh Pasal 21 ayat (3) & PMK 250/PMK.03/2008",
    officialLink: "https://www.pajak.go.id/id/pph-pasal-21-karyawan"
  },
  {
    id: 'ptkp',
    title: 'PTKP (Penghasilan Tidak Kena Pajak)',
    category: 'Pajak Karyawan',
    icon: <User size={20} />,
    eli5: "Anggap saja ini 'jatah hidup' minimal dari negara. Pemerintah tahu kita butuh uang buat makan dan kebutuhan dasar. Jadi, penghasilanmu sebesar angka PTKP ini dianggap 'uang dapur' dan GRATIS dari pajak. Cuma kelebihannya yang dipajaki.",
    howItWorks: "PTKP berfungsi sebagai pengurang penghasilan neto. Nilainya berbeda-beda tergantung statusmu (Jomblo vs Menikah) dan jumlah tanggungan (Anak/Ortu pensiunan). Semakin banyak tanggungan, semakin besar PTKP, dan semakin kecil pajakmu.",
    formula: "Diri Sendiri: 54Jt | Menikah: +4.5Jt | Per Anak: +4.5Jt (Maks 3)",
    legalBasis: "PMK No. 101/PMK.010/2016",
    officialLink: "https://www.pajak.go.id/id/seri-pph-ptkp"
  },
  {
    id: 'pph21',
    title: 'PPh Pasal 21 (Pajak Karyawan)',
    category: 'Pajak Karyawan',
    icon: <Percent size={20} />,
    eli5: "Bayangkan kamu bekerja dan dapat gaji. Pemerintah minta sedikit bagian dari gajimu itu untuk membangun jalan, sekolah, dan rumah sakit. Tapi tenang, Pemerintah baik hati: jika gajimu di bawah batas tertentu (PTKP), kamu gratis pajak!",
    howItWorks: "Pajak ini dipotong langsung oleh kantor dari gaji bulananmu. Jadi uang yang masuk ke rekeningmu sudah 'bersih'. Sifatnya progresif: makin besar gajimu, persentase potongannya makin besar.",
    formula: "(Gaji Bruto Setahun - Biaya Jabatan - PTKP) × Tarif Lapisan Pajak",
    legalBasis: "UU HPP No. 7 Tahun 2021 & PP 58 Tahun 2023",
    officialLink: "https://pajak.go.id/index.php/id/pph-pasal-2126"
  },
  {
    id: 'pesangon',
    title: 'Pajak Pesangon & Pensiun',
    category: 'Pajak Karyawan',
    icon: <UserMinus size={20} />,
    eli5: "Kalau kamu berhenti kerja (PHK/Pensiun) dan dapat uang 'perpisahan' yang besar sekaligus, uang itu pajaknya beda lho. Kabar baiknya: 50 Juta pertama GRATIS pajak! Sisanya baru kena pajak yang tarifnya lebih ringan daripada gaji biasa.",
    howItWorks: "Pajak ini bersifat FINAL. Tarifnya bertingkat: 0% (0-50jt), 5% (50-100jt), 15% (100-500jt), 25% (>500jt). Untuk Manfaat Pensiun/JHT, tarifnya cuma 0% dan 5% (diatas 50jt).",
    formula: "Lapisan Bruto × Tarif Pesangon (0%, 5%, 15%, 25%)",
    legalBasis: "PP 68 Tahun 2009",
    officialLink: "https://www.pajak.go.id/id/pph-pasal-21-atas-uang-pesangon"
  },
  {
    id: 'nppn',
    title: 'PPh Freelancer (NPPN)',
    category: 'Pajak Usaha & Profesi',
    icon: <PenTool size={20} />,
    eli5: "Kalau kamu Dokter, Youtuber, atau Freelancer yang tidak terikat satu kantor, kamu boleh pakai metode 'kira-kira' (Norma) untuk hitung keuntungan bersihmu. Jadi kamu tidak perlu pembukuan ribet (catat struk bensin, listrik, dll), cukup catat total omzet setahun saja.",
    howItWorks: "Pemerintah sudah menetapkan persentase keuntungan bersih (Norma) untuk setiap pekerjaan. Misal Dokter dianggap untung 50% dari omzet. Jadi pajakmu dihitung dari 50% omzet itu, dikurangi PTKP, lalu dikalikan tarif pajak biasa. Syaratnya omzet setahun < 4.8 Miliar.",
    formula: "(Omzet × Tarif Norma% - PTKP) × Tarif Progresif",
    legalBasis: "PER-17/PJ/2015 & UU HPP",
    officialLink: "https://www.pajak.go.id/id/norma-penghitungan-penghasilan-neto"
  },
  {
    id: 'pph23',
    title: 'PPh Pasal 23 (Jasa & Modal)',
    category: 'Pajak Usaha & Profesi',
    icon: <Building2 size={20} />,
    eli5: "Ini pajak kalau kamu dapat uang 'santai' atau uang dari keahlian khusus. Contoh: Kamu menyewakan alat kamera, atau kamu dapat dividen (bagi hasil) saham, atau kamu dibayar karena jasa desain. Pemberi uang yang akan memotong pajaknya buat negara.",
    howItWorks: "Pihak yang membayar tagihanmu akan memotong 2% (untuk jasa/sewa) atau 15% (untuk dividen/hadiah) dari total tagihan sebelum membayarnya ke kamu. Awas! Kalau kamu tidak punya NPWP, potongannya jadi 2x lipat (100% lebih mahal).",
    formula: "Nilai Bruto Tagihan × Tarif (2% atau 15%)",
    legalBasis: "UU PPh Pasal 23 & PMK-141/PMK.03/2015",
    officialLink: "https://www.pajak.go.id/id/pph-pasal-23"
  },
  {
    id: 'pph_final',
    title: 'PPh Final (Pasal 4 Ayat 2)',
    category: 'Pajak Usaha & Profesi',
    icon: <Percent size={20} />,
    eli5: "Ini adalah pajak 'Selesai di Tempat'. Sekali kamu bayar pajak ini saat transaksi, urusannya selesai. Kamu tidak perlu hitung ulang lagi di akhir tahun. Biasanya kena kalau kamu menyewakan rumah, jualan tanah, atau punya usaha UMKM.",
    howItWorks: "Berbeda dengan PPh 21 yang bisa dihitung ulang (kredit pajak), PPh Final benar-benar putus. Uang yang kamu terima sudah dipotong pajak dan tidak bisa diminta kembali/dikreditkan.",
    formula: "Omzet/Nilai Transaksi × Tarif Tertentu (Misal: 0.5% UMKM, 10% Sewa Gedung)",
    legalBasis: "PP 23 Tahun 2018 (UMKM) & UU PPh Pasal 4 ayat (2)",
    officialLink: "https://www.pajak.go.id/id/pph-final"
  },
  {
    id: 'pph_badan',
    title: 'PPh Badan (Pajak Perusahaan)',
    category: 'Pajak Usaha & Profesi',
    icon: <Factory size={20} />,
    eli5: "Kalau kamu punya PT atau CV, perusahaanmu dianggap orang terpisah (Badan) yang juga harus bayar pajak. Untuk UMKM (omzet < 4.8M), pajaknya super murah cuma 0.5% dari omzet kotor. Tapi kalau sudah besar, pajaknya dihitung 22% dari keuntungan bersih.",
    howItWorks: "Ada dua skema: Final UMKM (0.5% x Omzet) yang simpel tapi ada batas waktu (3-7 tahun). Setelah itu wajib pakai Tarif Umum (22% x Laba Kena Pajak). Tarif umum punya diskon 50% (Fasilitas 31E) untuk bagian omzet sampai 4.8 Miliar.",
    formula: "UMKM: 0.5% x Omzet | Umum: 22% x (Laba - Biaya)",
    legalBasis: "UU HPP (Tarif 22%) & PP 23 Tahun 2018 (UMKM)",
    officialLink: "https://www.pajak.go.id/id/pph-badan"
  },
  {
    id: 'ppn',
    title: 'PPN (Pajak Pertambahan Nilai)',
    category: 'Pajak Konsumsi & Impor',
    icon: <Percent size={20} />,
    eli5: "Pernah beli jajan di minimarket dan harganya nambah sedikit? Itu PPN. Ini adalah pajak 'titipan' saat kita membeli barang atau jasa. Penjual memungut dari kita, lalu menyetorkannya ke negara.",
    howItWorks: "Setiap ada pertambahan nilai (dari pabrik -> distributor -> toko -> kita), ada pajak 11%. PPN sebenarnya beban konsumen akhir (kita). Pengusaha hanya bertugas memungut dan menyetor.",
    formula: "Harga Jual × 11%",
    legalBasis: "UU HPP (Klaster PPN) - Berlaku Tarif 11% sejak 2022",
    officialLink: "https://www.pajak.go.id/id/ppn"
  },
  {
    id: 'ppnbm',
    title: 'PPnBM (Pajak Barang Mewah)',
    category: 'Pajak Konsumsi & Impor',
    icon: <Gem size={20} />,
    eli5: "Ini pajak khusus 'Sultan'. Kalau kamu beli barang yang super mewah (Ferrari, Yacht, Apartemen Mahal), kamu kena pajak ekstra selain PPN. Tujuannya supaya adil: yang kaya banget bayar pajak lebih banyak.",
    howItWorks: "Hanya dipungut SATU KALI saja, yaitu saat barang itu diproduksi pabrik atau saat diimpor masuk ke Indonesia. Jadi kalau kamu beli mobil bekas mewah, biasanya tidak kena PPnBM lagi.",
    formula: "(Harga Barang - PPN) × Tarif Mewah (10% s.d. 200%)",
    legalBasis: "UU PPN dan PPnBM",
    officialLink: "https://www.pajak.go.id/id/ppnbm"
  },
  {
    id: 'bea_cukai',
    title: 'Bea Cukai (Pajak Impor)',
    category: 'Pajak Konsumsi & Impor',
    icon: <Ship size={20} />,
    eli5: "Kalau kamu beli barang dari luar negeri (impor), itu seperti 'tamu' yang masuk ke rumah kita. Tamu ini harus bayar tiket masuk (Bea Masuk) dan pajak (PPN/PPh). Tujuannya supaya harga barang impor tidak terlalu murah dan mematikan produk lokal.",
    howItWorks: "Pemerintah memberi keringanan: Jika harga barang di bawah USD 3, bebas Bea Masuk (tapi tetap bayar PPN). Jika di atas USD 3, kena Bea Masuk + PPN. Hati-hati untuk Tas, Sepatu, dan Tekstil tarifnya jauh lebih tinggi untuk melindungi industri dalam negeri.",
    formula: "Nilai CIF (Harga+Ongkir+Asuransi) × Kurs × (Bea Masuk% + PPN% + PPh%)",
    legalBasis: "PMK 199/PMK.010/2019 & PMK 96/2023",
    officialLink: "https://www.beacukai.go.id/faq/ketentuan-kepabeanan-cukai-dan-pajak-atas-impor-dan-ekspor-barang-kiriman.html"
  },
  {
    id: 'investasi',
    title: 'Pajak Investasi (Kripto, Saham, Emas)',
    category: 'Pajak Aset & Properti',
    icon: <Bitcoin size={20} />,
    eli5: "Kalau kamu untung dari main saham atau kripto, ada pajaknya juga lho. Tapi pajaknya 'Final', artinya langsung dipotong saat transaksi. Khusus kripto, kalau kamu beli di tempat resmi (terdaftar Bappebti) pajaknya jauh lebih murah daripada tempat ilegal.",
    howItWorks: "Kripto kena PPh (0.1%) + PPN (0.11%) saat transaksi di exchange legal. Saham kena 0.1% saat MENJUAL saja. Emas batangan kena PPh 22 saat membeli (0.25% kalau ada NPWP). Semua ini dipungut oleh platform/penjual.",
    formula: "Kripto: 0.21% (Legal) | Saham: 0.1% (Jual) | Emas: 0.25% (Beli)",
    legalBasis: "PMK 68/2022 (Kripto), UU PPh (Saham), PMK 48/2023 (Emas)",
    officialLink: "https://www.pajak.go.id/id/pajak-kripto"
  },
  {
    id: 'bphtb',
    title: 'BPHTB (Pajak Jual Beli Rumah)',
    category: 'Pajak Aset & Properti',
    icon: <Home size={20} />,
    eli5: "Kalau kamu beli rumah, kamu harus bayar 'uang administrasi' ke Pemda setempat biar namanya sah jadi milikmu. Di sisi lain, penjual juga harus bayar pajak (PPh) karena dapat uang dari hasil jualan rumah. Jadi dua-duanya kena.",
    howItWorks: "Pembeli bayar BPHTB (5%) dari harga transaksi dikurangi batas tidak kena pajak (NPOPTKP). Penjual bayar PPh Final (2.5%) dari harga transaksi penuh. Pajak ini wajib lunas sebelum Akta Jual Beli ditandatangani Notaris.",
    formula: "Pembeli: (Harga - NPOPTKP) x 5% | Penjual: Harga x 2.5%",
    legalBasis: "UU HKPD No. 1 Tahun 2022 & PP 34 Tahun 2016",
    officialLink: "https://pajak.go.id/id/pph-atas-pengalihan-hak-atas-tanah-danatau-bangunan"
  },
  {
    id: 'pkb',
    title: 'PKB (Pajak Kendaraan Bermotor)',
    category: 'Pajak Aset & Properti',
    icon: <Car size={20} />,
    eli5: "Setiap tahun kamu harus perpanjang STNK motor/mobilmu. Itu ibarat 'biaya langganan' menggunakan jalan raya. Didalamnya juga ada asuransi (SWDKLLJ) buat jaga-jaga kalau ada kecelakaan. Kalau kamu punya lebih dari 1 kendaraan atas namamu, biayanya makin mahal (Progresif).",
    howItWorks: "Pajak dihitung dari Nilai Jual (NJKB) yang ditetapkan pemerintah (bukan harga pasar). Tarifnya progresif: Mobil pertama misal 2%, mobil kedua jadi 2.5%. Semakin banyak kendaraan, tarifnya naik.",
    formula: "(NJKB × Tarif Progresif) + SWDKLLJ + Biaya Admin",
    legalBasis: "UU HKPD No. 1 Tahun 2022 & Perda Provinsi",
    officialLink: "https://samsatdigital.id/"
  }
];

const FAQPage: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>('biaya_jabatan');

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-12">
      {/* Privacy note */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3.5 md:px-5">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-blue-600" />
        <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800">Privasi & keamanan data terjamin.</span>{' '}
          Seluruh perhitungan diproses di perangkat Anda — tidak ada data pribadi yang dikirim atau disimpan di server.
        </p>
      </div>

      {/* Topic groups */}
      {CATEGORIES.map((category) => {
        const items = faqData.filter((item) => item.category === category);
        if (items.length === 0) return null;

        return (
          <section key={category} className="space-y-3">
            <div className="flex items-center gap-3 px-1">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-500">{category}</h2>
              <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40 divide-y divide-slate-100">
              {items.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-button-${item.id}`;

                return (
                  <div key={item.id}>
                    <button
                      id={buttonId}
                      onClick={() => toggle(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="group flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/60 md:gap-4 md:px-5"
                    >
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${isOpen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                        {item.icon}
                      </div>
                      <h3 className={`flex-1 text-[15px] font-semibold leading-snug transition-colors md:text-base ${isOpen ? 'text-slate-900' : 'text-slate-700'}`}>
                        {item.title}
                      </h3>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-slate-900' : 'text-slate-400'}`}
                      />
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      inert={!isOpen}
                      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <div className="space-y-5 px-4 pb-6 md:px-5">
                          {/* Simple explanation */}
                          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 md:p-5">
                            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600">
                              Penjelasan Simpel
                            </p>
                            <p className="text-sm leading-relaxed text-slate-700">{item.eli5}</p>
                          </div>

                          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
                            {/* Mechanism + formula */}
                            <div className="space-y-4">
                              <div>
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  Cara Kerja
                                </p>
                                <p className="text-sm leading-relaxed text-slate-600">{item.howItWorks}</p>
                              </div>
                              <div className="rounded-xl bg-slate-900 p-4 text-white">
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                  Rumus
                                </p>
                                <p className="text-sm font-medium leading-relaxed">{item.formula}</p>
                              </div>
                            </div>

                            {/* Legal basis + source */}
                            <div className="flex flex-col">
                              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                Dasar Hukum
                              </p>
                              <p className="text-sm leading-relaxed text-slate-600">{item.legalBasis}</p>
                              <a
                                href={item.officialLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline underline-offset-2 md:mt-auto md:pt-6"
                              >
                                Baca di situs resmi
                                <ArrowRight size={14} className="-rotate-45" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Footer note */}
      <div className="flex items-center justify-center gap-2 pt-1 text-xs text-slate-400">
        <Info size={13} className="shrink-0" />
        <p>Informasi merujuk pada peraturan perpajakan Indonesia terbaru (UU HPP & PMK).</p>
      </div>
    </div>
  );
};

export default FAQPage;
