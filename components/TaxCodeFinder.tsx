import React, { useEffect, useId, useRef, useState } from 'react';
import { TAX_CODES, type TaxCodeItem } from '../constants';
import { Check, Copy, Hash, Info, Link, Search, X } from './Icons';

type CategoryFilter = 'ALL' | TaxCodeItem['category'];

const CATEGORY_FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'ALL', label: 'Semua' },
  { id: 'PPH', label: 'PPh umum' },
  { id: 'FINAL', label: 'PPh final' },
  { id: 'PPN', label: 'PPN' },
  { id: 'SANKSI', label: 'Sanksi / STP' },
];

const CATEGORY_LABELS: Record<TaxCodeItem['category'], string> = {
  PPH: 'PPh umum',
  FINAL: 'PPh final',
  PPN: 'PPN',
  SANKSI: 'Sanksi / STP',
};

const CATEGORY_STYLES: Record<TaxCodeItem['category'], string> = {
  PPH: 'bg-blue-50 text-blue-700 ring-blue-700/10',
  FINAL: 'bg-emerald-50 text-emerald-700 ring-emerald-700/10',
  PPN: 'bg-amber-50 text-amber-700 ring-amber-700/10',
  SANKSI: 'bg-rose-50 text-rose-700 ring-rose-700/10',
};

const CATEGORY_COUNTS: Record<CategoryFilter, number> = {
  ALL: TAX_CODES.length,
  PPH: TAX_CODES.filter((item) => item.category === 'PPH').length,
  FINAL: TAX_CODES.filter((item) => item.category === 'FINAL').length,
  PPN: TAX_CODES.filter((item) => item.category === 'PPN').length,
  SANKSI: TAX_CODES.filter((item) => item.category === 'SANKSI').length,
};

const TaxCodeFinder: React.FC = () => {
  const searchId = useId();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('ALL');
  const [copyFeedback, setCopyFeedback] = useState<{ id: string; status: 'copied' | 'error' } | null>(null);
  const feedbackTimer = useRef<number | null>(null);

  const uniqueKapCount = new Set(TAX_CODES.map((item) => item.kap)).size;
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredCodes = TAX_CODES.filter((item) => {
    const matchesSearch = [
      item.kap,
      item.kjs,
      item.desc,
      CATEGORY_LABELS[item.category],
    ].some((value) => value.toLowerCase().includes(normalizedSearch));

    return matchesSearch && (activeCategory === 'ALL' || item.category === activeCategory);
  });
  const hasActiveFilters = normalizedSearch.length > 0 || activeCategory !== 'ALL';

  useEffect(() => () => {
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
  }, []);

  const handleCopy = async (text: string, id: string) => {
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);

    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback({ id, status: 'copied' });
    } catch {
      setCopyFeedback({ id, status: 'error' });
    }

    feedbackTimer.current = window.setTimeout(() => setCopyFeedback(null), 2200);
  };

  const renderCodeValue = (value: string, label: 'KAP' | 'KJS', id: string) => {
    const isCopied = copyFeedback?.id === id && copyFeedback.status === 'copied';

    return (
      <div className="flex min-w-32 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <code className="font-mono text-sm font-semibold tabular-nums text-slate-900">{value}</code>
        <button
          type="button"
          onClick={() => void handleCopy(value, id)}
          aria-label={`Salin ${label} ${value}`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-white hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 active:scale-[0.98]"
        >
          {isCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
        </button>
      </div>
    );
  };

  const renderPairCopyButton = (code: TaxCodeItem, className = '') => {
    const pairId = `pair-${code.kap}-${code.kjs}`;
    const isCopied = copyFeedback?.id === pairId && copyFeedback.status === 'copied';

    return (
      <button
        type="button"
        onClick={() => void handleCopy(`${code.kap} ${code.kjs}`, pairId)}
        aria-label={`Salin KAP ${code.kap} dan KJS ${code.kjs}`}
        className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          isCopied ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
        } ${className}`}
      >
        {isCopied ? <Check size={15} /> : <Copy size={15} />}
        {isCopied ? 'Tersalin' : 'Salin pasangan'}
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 font-sans text-slate-900">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-white to-blue-50/60 shadow-sm">
        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-start md:justify-between md:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
              <Hash size={22} />
            </div>
            <div className="min-w-0">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">Referensi pembayaran</p>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Temukan pasangan KAP dan KJS</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Cari kode berdasarkan jenis pajak, tujuan setoran, atau nomor kode sebelum membuat ID Billing.
              </p>
            </div>
          </div>
          <a
            href="https://pajak.go.id/kode-jenis-pajak-dan-kode-jenis-setoran"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <Link size={16} />
            Referensi resmi DJP
          </a>
        </div>

        <div className="grid grid-cols-3 border-t border-slate-200/80 bg-white/70">
          <div className="px-4 py-4 sm:px-7">
            <p className="text-xl font-bold tabular-nums text-slate-900">{TAX_CODES.length}</p>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">kombinasi setoran</p>
          </div>
          <div className="border-x border-slate-200/80 px-4 py-4 sm:px-7">
            <p className="text-xl font-bold tabular-nums text-slate-900">{uniqueKapCount}</p>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">kode akun pajak</p>
          </div>
          <div className="px-4 py-4 sm:px-7">
            <p className="text-xl font-bold tabular-nums text-slate-900">{CATEGORY_FILTERS.length - 1}</p>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">kelompok kode</p>
          </div>
        </div>
      </section>

      <section aria-label="Pencarian dan filter kode pajak" className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div>
          <label htmlFor={searchId} className="mb-2 block text-sm font-semibold text-slate-800">
            Cari jenis setoran atau kode
          </label>
          <div className="relative">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id={searchId}
              type="search"
              inputMode="search"
              autoComplete="off"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Contoh: sewa, gaji, 411124, atau 100"
              className="min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Kelompok pajak</p>
          <div role="group" aria-label="Filter kelompok pajak" className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((category) => {
              const isActive = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveCategory(category.id)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                    isActive
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>{category.label}</span>
                  <span className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {CATEGORY_COUNTS[category.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="tax-code-results-heading" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="tax-code-results-heading" className="text-lg font-bold tracking-tight text-slate-900">Daftar kode setoran</h2>
            <p aria-live="polite" className="mt-1 text-sm text-slate-500">
              {filteredCodes.length} kode ditemukan
              {hasActiveFilters ? ' sesuai pencarian dan filter.' : ' tersedia di direktori.'}
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setActiveCategory('ALL');
                setCopyFeedback(null);
              }}
              className="inline-flex min-h-10 items-center self-start rounded-lg px-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 sm:self-auto"
            >
              Hapus semua filter
            </button>
          )}
        </div>

        {copyFeedback?.status === 'error' && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            Kode tidak dapat disalin. Pilih kode secara manual lalu salin.
          </p>
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {copyFeedback?.status === 'copied' ? 'Kode berhasil disalin.' : ''}
        </p>

        {filteredCodes.length > 0 ? (
          <>
            <section aria-label="Daftar kode pajak" className="space-y-3 md:hidden">
              {filteredCodes.map((code) => (
                <article key={`${code.kap}-${code.kjs}`} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset ${CATEGORY_STYLES[code.category]}`}>
                      {CATEGORY_LABELS[code.category]}
                    </span>
                    {renderPairCopyButton(code, 'shrink-0 px-2.5 text-xs')}
                  </div>
                  <h3 className="mt-3 text-sm font-semibold leading-5 text-slate-900">{code.desc}</h3>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="min-w-0">
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">KAP</p>
                      {renderCodeValue(code.kap, 'KAP', `kap-${code.kap}-${code.kjs}`)}
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">KJS</p>
                      {renderCodeValue(code.kjs, 'KJS', `kjs-${code.kap}-${code.kjs}`)}
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <div
              role="region"
              aria-label="Daftar kode pajak; gulir horizontal jika diperlukan"
              tabIndex={0}
              className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:block"
            >
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th scope="col" className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-500">Jenis setoran</th>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-500">KAP</th>
                  <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-500">KJS</th>
                  <th scope="col" className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Salin pasangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCodes.map((code) => {
                  const key = `${code.kap}-${code.kjs}`;

                  return (
                    <tr key={key} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <div className="flex flex-col items-start gap-2">
                          <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset ${CATEGORY_STYLES[code.category]}`}>
                            {CATEGORY_LABELS[code.category]}
                          </span>
                          <span className="max-w-md text-sm font-medium leading-5 text-slate-800">{code.desc}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">{renderCodeValue(code.kap, 'KAP', `kap-${key}`)}</td>
                      <td className="px-4 py-4">{renderCodeValue(code.kjs, 'KJS', `kjs-${key}`)}</td>
                      <td className="px-5 py-4 text-right">
                        {renderPairCopyButton(code)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Search size={20} />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">Kode tidak ditemukan</h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
              Coba kata kunci atau kelompok pajak lain untuk menemukan jenis setoran yang dicari.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setActiveCategory('ALL');
                }}
                className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2"
              >
                Tampilkan semua kode
              </button>
            )}
          </div>
        )}

        <p className="flex items-start gap-2 px-1 text-xs leading-5 text-slate-500">
          <Info size={15} className="mt-0.5 shrink-0 text-slate-400" />
          Kode pada direktori ini merupakan referensi. Pastikan jenis setoran sesuai dengan kewajiban pajak dan petunjuk terbaru DJP.
        </p>
      </section>
    </div>
  );
};

export default TaxCodeFinder;
