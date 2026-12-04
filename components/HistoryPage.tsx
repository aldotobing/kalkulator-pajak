import ReportModal from './ReportModal';
import { ReportSection, ReportRows, ReportTotal, ReportNotes } from './ReportContent';

import React, { useId, useLayoutEffect, useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getHistory, clearHistory, deleteHistoryItem } from '../services/historyService';
import { HistoryItem, TaxType } from '../types';
import { formatCurrency } from '../services/taxLogic';
import { History, Trash2, Clock, Calendar, ArrowRight, X, Printer, Check, Calculator, FileText } from './Icons';

type DeleteConfirmationTarget =
  | { kind: 'item'; item: HistoryItem }
  | { kind: 'all'; count: number };

interface DeleteConfirmationDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const DeleteConfirmationDialog: React.FC<DeleteConfirmationDialogProps> = ({
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    cancelButtonRef.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="w-[calc(100%-2rem)] max-w-md rounded-[1.75rem] border border-white/80 bg-white p-0 text-slate-900 shadow-[0_24px_64px_rgba(15,23,42,0.2)] backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="p-6 sm:p-7">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 size={19} aria-hidden="true" />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-red-700">Konfirmasi penghapusan</p>
        <h2 id={titleId} className="mt-1 text-xl font-bold tracking-tight text-slate-950">{title}</h2>
        <p id={descriptionId} className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          >
            <Trash2 size={16} aria-hidden="true" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
};

const HistoryPage: React.FC = () => {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<DeleteConfirmationTarget | null>(null);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  // Retain the existing invoice detail behavior; report dialogs manage their own lock.
  useEffect(() => {
    if (selectedItem?.type !== TaxType.INVOICE) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [selectedItem]);

  const requestDelete = (e: React.MouseEvent | null, item: HistoryItem) => {
    if (e) e.stopPropagation();
    setDeleteConfirmation({ kind: 'item', item });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmation) return;

    if (deleteConfirmation.kind === 'all') {
      clearHistory();
      setHistory([]);
      setSelectedItem(null);
    } else {
      const updated = deleteHistoryItem(deleteConfirmation.item.id);
      setHistory(updated);
      if (selectedItem?.id === deleteConfirmation.item.id) setSelectedItem(null);
    }

    setDeleteConfirmation(null);
  };

  const handleClearAll = () => {
    setDeleteConfirmation({ kind: 'all', count: history.length });
  };

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short', // Short month for mobile compactness
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  // Helper to get color theme
  const getThemeColor = (type: string) => {
     if (type === 'PPH21' || type === 'INVOICE') return 'text-blue-600 bg-blue-100 border-blue-200';
     if (type === 'PPN') return 'text-orange-600 bg-orange-100 border-orange-200';
     if (type === 'PPNBM') return 'text-rose-600 bg-rose-100 border-rose-200';
     return 'text-purple-600 bg-purple-100 border-purple-200';
  };

  // Parser for the details string to render nice UI
  const renderDetailsContent = (detailsRaw: string | undefined) => {
    if (!detailsRaw) return <p className="text-slate-400 italic text-center py-4">Tidak ada rincian tambahan.</p>;

    const lines = detailsRaw.split('\n');
    
    return (
      <div className="border border-slate-200 rounded-xl overflow-hidden text-sm">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return null;
          
          // Check for separator
          if (trimmed.includes('----')) {
            return <div key={idx} className="h-px bg-slate-200 my-0"></div>;
          }

          // Check for Key: Value pair
          const separatorIndex = trimmed.indexOf(':');
          if (separatorIndex !== -1) {
             const label = trimmed.substring(0, separatorIndex).trim();
             const value = trimmed.substring(separatorIndex + 1).trim();
             
             return (
               <div key={idx} className="flex justify-between items-center py-2.5 px-4 border-b last:border-0 border-slate-100 even:bg-slate-50 hover:bg-blue-50/30 transition-colors">
                 <span className="text-slate-500 font-medium text-xs md:text-sm">{label}</span>
                 <span className="text-slate-900 font-bold text-xs md:text-sm text-right">{value}</span>
               </div>
             );
          }

          // Fallback for other text (headers etc)
          return (
            <div key={idx} className="py-2 px-4 bg-slate-50 font-bold text-slate-900 text-xs md:text-sm border-b border-slate-100">
               {trimmed}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Toolbar Actions */}
      {history.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <p className="text-sm text-slate-500">
            <span className="font-bold text-slate-800">{history.length}</span> perhitungan tersimpan
          </p>
          <div className="flex items-center gap-2">
            <button
              data-report-trigger onClick={() => setIsReportOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-xl transition-colors text-sm font-bold"
            >
              <Printer size={16} />
              Pratinjau laporan
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 rounded-xl transition-colors text-sm font-bold"
            >
              <Trash2 size={16} />
              Hapus Semua
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {history.length === 0 ? (
        <div className="text-center py-16 md:py-20 bg-white rounded-3xl border border-slate-200/60 shadow-sm px-4">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-slate-300">
            <Clock size={32} className="md:w-10 md:h-10" />
          </div>
          <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">Belum ada riwayat</h3>
          <p className="text-sm md:text-base text-slate-500">Lakukan perhitungan pajak dan klik "Simpan" untuk melihatnya disini.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:gap-4">
            {history.map((item) => (
              <div 
                key={item.id}
                onClick={() => setSelectedItem(item)}
                role="button" tabIndex={0} aria-label={`Lihat rincian ${item.title}`}
                onKeyDown={event => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); setSelectedItem(item); } }}
                className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group relative overflow-hidden cursor-pointer active:scale-[0.98]"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 md:gap-4 relative z-10">
                  <div className="flex items-start gap-3 md:gap-5 w-full md:w-auto">
                     <div className={`p-2.5 md:p-3.5 rounded-xl md:rounded-2xl shrink-0 border ${getThemeColor(item.type)}`}>
                       {item.type === TaxType.INVOICE ? <FileText size={20} className="md:w-6 md:h-6" /> : <Clock size={20} className="md:w-6 md:h-6" />}
                     </div>
                     <div className="flex-1 min-w-0">
                       <div className="flex flex-wrap items-center gap-x-2 md:gap-x-3 gap-y-1 mb-1">
                         <h4 className="font-bold text-slate-900 text-base md:text-lg truncate">{item.title}</h4>
                         <span className="text-[9px] md:text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 uppercase tracking-wider whitespace-nowrap">
                           {formatDate(item.timestamp)}
                         </span>
                       </div>
                       <p className="text-slate-500 text-xs md:text-sm font-medium truncate pr-8">{item.summary}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between w-full md:w-auto gap-4 mt-1 md:mt-0 pl-12 md:pl-0 border-t md:border-0 border-slate-50 pt-3 md:pt-0">
                     <div className="text-left md:text-right flex-1 md:flex-none">
                       <span className="block text-[9px] md:text-xs font-bold text-slate-400 uppercase tracking-wider">{item.type === TaxType.INVOICE ? 'Total Tagihan' : 'Nominal Pajak'}</span>
                       <span className="text-lg md:text-xl font-extrabold text-slate-800">{formatCurrency(item.resultAmount)}</span>
                     </div>
                     
                     <button
                       type="button"
                       onClick={(e) => requestDelete(e, item)}
                       className="p-2 md:p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors shrink-0 no-print"
                       aria-label={`Hapus ${item.title}`}
                       title="Hapus"
                     >
                       <Trash2 size={18} className="md:w-5 md:h-5" />
                     </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}


       <ReportModal
         isOpen={isReportOpen}
         onClose={() => setIsReportOpen(false)}
         title="Riwayat perhitungan"
         subtitle={`${history.length} perhitungan tersimpan`}
       >
         <ReportSection title="Daftar perhitungan">
           <table className="report-table">
             <thead>
               <tr>
                 <th>Tanggal</th>
                 <th>Perhitungan / keterangan</th>
                 <th className="numeric">Hasil</th>
               </tr>
             </thead>
             <tbody>
               {history.map((item) => (
                 <tr key={item.id}>
                   <td>{new Date(item.timestamp).toLocaleDateString('id-ID')}</td>
                   <td>
                     <strong>{item.title}</strong>
                     <br />
                     {item.summary}
                   </td>
                   <td className="numeric">
                     {item.type === TaxType.TAX_HEALTH
                       ? `${item.resultAmount} / 100`
                       : formatCurrency(item.resultAmount)}
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </ReportSection>
         <ReportNotes>
           <p>
             Nilai mengikuti jenis perhitungan: pajak, gaji bruto, total tagihan, atau skor simulasi.
             Buka rincian tersimpan untuk melihat asumsi setiap hasil.
           </p>
         </ReportNotes>
       </ReportModal>
       {selectedItem && selectedItem.type !== TaxType.INVOICE &&        <ReportModal isOpen onClose={() => setSelectedItem(null)} onDelete={() => requestDelete(null, selectedItem)} title={selectedItem.title} subtitle={`Tersimpan ${formatDate(selectedItem.timestamp)}`}>
          <ReportSection title="Ringkasan"><p>{selectedItem.summary}</p></ReportSection>
          <ReportTotal label={selectedItem.type === TaxType.TAX_HEALTH ? 'Skor simulasi' : selectedItem.type === TaxType.SIMULATION ? 'Estimasi gaji bruto' : 'Hasil perhitungan tersimpan'} value={selectedItem.type === TaxType.TAX_HEALTH ? `${selectedItem.resultAmount} / 100` : formatCurrency(selectedItem.resultAmount)} />
          <ReportSection title="Rincian tersimpan">{renderDetailsContent(selectedItem.details)}</ReportSection>
          <ReportNotes><p>Dokumen ID: {selectedItem.id}</p><p>Hasil menggunakan data dan asumsi yang tersimpan pada tanggal perhitungan.</p></ReportNotes>
       </ReportModal>}

       {/* DOCUMENT DETAIL MODAL */}
       {selectedItem?.type === TaxType.INVOICE && createPortal(
          <div className="fixed inset-0 z-[100] flex items-start justify-center py-4 sm:py-8 px-4 animate-enter modal-container overflow-y-auto bg-slate-900/60 backdrop-blur-sm">
             
             {/* Clickable Backdrop */}
             <div 
               className="fixed inset-0 transition-opacity"
               onClick={() => setSelectedItem(null)}
             ></div>
             
             {/* Document Card */}
             <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl flex flex-col animate-fade-up receipt-modal my-auto">
                
                {/* Document Content */}
                <div className="flex-1 p-6 md:p-12 bg-white text-slate-900 overflow-y-auto custom-scrollbar max-h-[75vh] md:max-h-[80vh]">
                    
                    {/* Document Header */}
                    <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4 md:pb-6 mb-6 md:mb-8">
                        <div className="flex flex-col">
                           <div className="flex items-center gap-2 md:gap-3 mb-2">
                              <div className="bg-blue-600 text-white p-1.5 md:p-2 rounded-lg">
                                 <Calculator size={16} className="md:w-5 md:h-5" />
                              </div>
                              <span className="font-black text-lg md:text-2xl tracking-tight text-slate-900">PajakKu Pro</span>
                           </div>
                           <p className="text-[10px] md:text-xs font-medium text-slate-500 uppercase tracking-wide">Platform Kalkulator Pajak Indonesia</p>
                        </div>
                        <div className="text-right">
                           <h2 className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Dokumen ID</h2>
                           <p className="font-bold text-[10px] md:text-xs text-slate-600 mb-2">{selectedItem.id.toUpperCase().substring(0, 12)}</p>
                           <h2 className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Tanggal Cetak</h2>
                           <p className="font-bold text-xs md:text-sm text-slate-900">{new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</p>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
                       <div>
                          <span className="block text-[10px] md:text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">{selectedItem.type === TaxType.INVOICE ? 'Jenis Dokumen' : 'Jenis Perhitungan'}</span>
                          <h1 className="text-2xl md:text-3xl font-black text-slate-900">{selectedItem.title}</h1>
                       </div>
                       <div className="bg-slate-100 px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-slate-600 text-xs md:text-sm font-medium border border-slate-200 w-fit">
                          {formatDate(selectedItem.timestamp)}
                       </div>
                    </div>

                    {/* Summary Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8 md:mb-10">
                       <div className="bg-slate-50 p-4 md:p-6 rounded-xl border border-slate-200">
                          <div className="flex items-center gap-2 mb-2 md:mb-3 text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                             <FileText size={12} className="md:w-[14px] md:h-[14px]"/>
                             {selectedItem.type === TaxType.INVOICE ? 'Detail Invoice' : 'Data Input'}
                          </div>
                          <p className="font-medium text-base md:text-lg text-slate-900 leading-relaxed">{selectedItem.summary}</p>
                       </div>
                       <div className="bg-slate-900 text-white p-4 md:p-6 rounded-xl shadow-lg flex flex-col justify-center">
                          <div className="flex items-center gap-2 mb-1 md:mb-2 text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                             <Check size={12} className="md:w-[14px] md:h-[14px]"/>
                             {selectedItem.type === TaxType.INVOICE ? 'Total Tagihan' : 'Total Estimasi Pajak'}
                          </div>
                          <p className="font-bold text-2xl md:text-4xl tracking-tight">{formatCurrency(selectedItem.resultAmount)}</p>
                       </div>
                    </div>

                    {/* Details Section - Structured View */}
                    <div className="mb-8 md:mb-12">
                       <h3 className="text-xs md:text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 md:mb-4 pb-2 flex items-center gap-2 border-b border-slate-100">
                          Rincian Lengkap
                       </h3>
                       {renderDetailsContent(selectedItem.details)}
                    </div>

                    {/* Footer Disclaimer */}
                    <div className="text-[10px] text-slate-400 text-center border-t border-slate-100 pt-4 md:pt-6 leading-relaxed">
                       <p>Dokumen ini dihasilkan secara otomatis oleh sistem PajakKu Pro berdasarkan data yang dimasukkan pengguna.</p>
                       <p>{selectedItem.type === TaxType.INVOICE ? 'Invoice ini dihasilkan pengguna dan bukan merupakan dokumen pajak resmi.' : 'Hasil perhitungan merupakan estimasi dan bukan bukti potong pajak resmi yang diakui oleh Direktorat Jenderal Pajak.'}</p>
                    </div>
                </div>

                {/* Actions Bar */}
                <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-200 rounded-b-xl flex flex-col md:flex-row justify-end gap-3 no-print z-10">
                    <button 
                       onClick={() => setSelectedItem(null)}
                       className="px-4 md:px-6 py-3 rounded-xl text-slate-500 font-bold hover:bg-slate-200 transition-colors text-sm md:text-base order-3 md:order-1"
                    >
                       Tutup
                    </button>
                    <button 
                       onClick={(e) => requestDelete(e, selectedItem)}
                       className="px-4 md:px-6 py-3 rounded-xl bg-red-50 text-red-500 font-bold border border-red-100 hover:bg-red-100 transition-colors text-sm md:text-base order-2"
                    >
                       Hapus
                    </button>
                    <button 
                       onClick={() => window.print()}
                       className="px-4 md:px-6 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:scale-105 transition-all flex items-center justify-center gap-2 text-sm md:text-base order-1 md:order-3"
                    >
                       <Printer size={18}/>
                       Cetak Dokumen
                    </button>
                </div>

             </div>
          </div>,
          document.body
       )}
       {deleteConfirmation && (
          <DeleteConfirmationDialog
             title={deleteConfirmation.kind === 'all' ? 'Hapus semua riwayat?' : 'Hapus riwayat ini?'}
             description={deleteConfirmation.kind === 'all'
                ? `Semua ${deleteConfirmation.count} perhitungan tersimpan akan dihapus permanen.`
                : `“${deleteConfirmation.item.title}” akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
             confirmLabel={deleteConfirmation.kind === 'all' ? 'Hapus semua' : 'Hapus'}
             onCancel={() => setDeleteConfirmation(null)}
             onConfirm={handleConfirmDelete}
          />
       )}
    </div>
  );
};

export default HistoryPage;
