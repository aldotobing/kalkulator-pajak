import React, { useLayoutEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Printer, X } from './Icons';
import './reports.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  kind?: 'report' | 'payslip' | 'letter';
  onDelete?: () => void;
}

// Mount the native dialog only while open, so focus returns to its trigger on close.
const OpenReport: React.FC<Omit<Props, 'isOpen'>> = ({
  onClose,
  title,
  subtitle,
  children,
  kind = 'report',
  onDelete,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const hintId = useId();
  const date = new Date().toLocaleDateString('id-ID', {
    dateStyle: 'long',
    timeZone: 'Asia/Jakarta',
  });

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  const handlePrint = () => {
    const previousTitle = document.title;
    document.title = `${title} — PajakKu Pro`;
    try {
      window.print();
    } finally {
      document.title = previousTitle;
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;
    const controls = Array.from(
      (event.currentTarget as HTMLDialogElement).querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]',
      ),
    ).filter((element) => element.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="report-dialog modal-container"
      aria-labelledby={titleId}
      aria-describedby={hintId}
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {/* Only mounted for reports, so invoice paper settings remain unchanged. */}
      <style>{'@media print { @page { size: A4; margin: 14mm 15mm; } }'}</style>
      <div className="report-frame receipt-modal">
        <header className="report-toolbar no-print">
          <div className="report-toolbar-label">
            <FileText size={18} aria-hidden="true" />
            <span>Pratinjau dokumen</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="report-close"
            aria-label="Tutup pratinjau"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="report-scroll" role="region" tabIndex={0} aria-label="Isi dokumen">
          <article className={`report-paper report-${kind}`}>
            {kind !== 'letter' && (
              <header className="report-document-header">
                <div className="report-brand">
                  PajakKu <strong>Pro</strong>
                  <span>{kind === 'payslip' ? 'Simulasi slip gaji' : 'Laporan perhitungan'}</span>
                </div>
                <div className="report-heading-row">
                  <div>
                    <h1 id={titleId}>{title}</h1>
                    {subtitle && <p className="report-subtitle">{subtitle}</p>}
                  </div>
                  <div className="report-date">
                    <span>Tanggal dokumen</span>
                    <time>{date}</time>
                  </div>
                </div>
              </header>
            )}
            {kind === 'letter' && (
              <h1 id={titleId} className="sr-only no-print">
                {title}
              </h1>
            )}
            <div className="report-content">{children}</div>
            {kind !== 'letter' && (
              <footer className="report-document-footer">
                <span>PajakKu Pro</span>
                <span>
                  {kind === 'payslip'
                    ? 'Simulasi • Bukan slip gaji resmi'
                    : 'Simulasi • Bukan dokumen pajak resmi'}
                </span>
              </footer>
            )}
          </article>
        </div>
        <footer className="report-actions no-print">
          <p id={hintId}>A4 · Pilih “Simpan sebagai PDF” di dialog cetak.</p>
          <div>
            {onDelete && (
              <button type="button" className="report-button report-button-danger" onClick={onDelete}>
                Hapus
              </button>
            )}
            <button
              type="button"
              className="report-button report-button-secondary"
              onClick={onClose}
            >
              Kembali
            </button>
            <button
              type="button"
              className="report-button report-button-primary"
              onClick={handlePrint}
            >
              <Printer size={17} aria-hidden="true" />
              Cetak / Simpan PDF
            </button>
          </div>
        </footer>
      </div>
    </dialog>,
    document.body,
  );
};

const ReportModal: React.FC<Props> = ({ isOpen, ...props }) =>
  isOpen ? <OpenReport {...props} /> : null;
export default ReportModal;
