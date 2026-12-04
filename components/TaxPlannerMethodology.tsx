import React from 'react';
import { BookOpen, Calculator, ChevronDown, Info, TrendingUp } from 'lucide-react';

const TaxPlannerMethodology: React.FC = () => (
    <section id="tax-planner-methodology" className="mt-8">
        <details className="group overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <summary className="flex cursor-pointer list-none items-center gap-4 p-5 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-500/20 sm:p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <BookOpen size={21} />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900">Cara kerja dan asumsi</span>
                    <span className="mt-1 block text-sm leading-5 text-slate-600">Lihat rumus, komponen pengurang, dan batas estimasi.</span>
                </span>
                <ChevronDown size={19} className="shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
            </summary>

            <div className="border-t border-slate-200 p-5 sm:p-6">
                <div className="mb-5 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-slate-700">
                    <Info size={18} className="mt-0.5 shrink-0 text-blue-700" />
                    <p>
                        Hasil merupakan simulasi berdasarkan asumsi dan aturan yang tertanam di aplikasi, bukan perhitungan resmi atau saran pajak. Verifikasi tarif dan batas yang berlaku sebelum mengambil keputusan.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <article className="rounded-xl bg-slate-50 p-5">
                        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                            <Calculator size={17} className="text-blue-700" />
                            Proyeksi PPh 21
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Simulator menggunakan pendekatan tahunan dengan tarif progresif Pasal 17. Bruto setahun dihitung dari gaji, tunjangan, THR, dan bonus.
                        </p>
                        <ol className="mt-4 space-y-2.5 text-sm leading-5 text-slate-700">
                            <li><span className="mr-2 font-semibold text-blue-700">01</span>Kurangi biaya jabatan, BPJS, dan zakat yang dimasukkan.</li>
                            <li><span className="mr-2 font-semibold text-blue-700">02</span>Kurangi PTKP untuk mendapatkan PKP.</li>
                            <li><span className="mr-2 font-semibold text-blue-700">03</span>Hitung estimasi pajak dari lapisan tarif progresif.</li>
                        </ol>
                    </article>

                    <article className="rounded-xl bg-slate-50 p-5">
                        <h3 className="font-semibold text-slate-900">Komponen dan batas</h3>
                        <dl className="mt-3 divide-y divide-slate-200 text-sm">
                            <div className="py-3">
                                <dt className="font-medium text-slate-800">BPJS</dt>
                                <dd className="mt-1 leading-5 text-slate-600">Mengikuti tarif dan batas upah yang digunakan simulator.</dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-medium text-slate-800">PTKP</dt>
                                <dd className="mt-1 leading-5 text-slate-600">Nilai mengikuti status perkawinan dan jumlah tanggungan yang dipilih.</dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-medium text-slate-800">Freelancer dan UMKM</dt>
                                <dd className="mt-1 leading-5 text-slate-600">Menggunakan asumsi norma dan batas usaha yang tercantum pada model; kelayakan aktual perlu diperiksa.</dd>
                            </div>
                        </dl>
                    </article>

                    <article className="rounded-xl bg-slate-50 p-5">
                        <h3 className="font-semibold text-slate-900">Apa yang dibandingkan?</h3>
                        <ul className="mt-3 space-y-3 text-sm leading-5 text-slate-600">
                            <li><span className="font-medium text-slate-800">Karyawan:</span> estimasi pajak progresif, biaya jabatan, dan BPJS jika dipilih.</li>
                            <li><span className="font-medium text-slate-800">Freelancer:</span> menggunakan asumsi norma 50% pada simulator.</li>
                            <li><span className="font-medium text-slate-800">UMKM:</span> menggunakan asumsi omzet tidak kena pajak dan tarif final dalam simulator.</li>
                        </ul>
                    </article>

                    <article className="rounded-xl bg-slate-50 p-5">
                        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                            <TrendingUp size={17} className="text-blue-700" />
                            Proyeksi dan daya beli
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                            Kenaikan gaji dan inflasi diterapkan secara majemuk. Nilai bersih setelah inflasi menunjukkan perkiraan daya beli dalam nilai saat ini, bukan jumlah rupiah masa depan.
                        </p>
                    </article>
                </div>
            </div>
        </details>
    </section>
);

export default TaxPlannerMethodology;
