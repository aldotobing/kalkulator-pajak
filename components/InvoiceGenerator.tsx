import React, { useState, useRef, useLayoutEffect } from 'react';
import { formatCurrency } from '../services/taxLogic';
import { Printer, Plus, Trash, FileText } from './Icons';

interface InvoiceItem {
  id: string;
  desc: string;
  qty: number;
  price: number;
}

type AutoResizeTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = (props) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
  }, [props.value]);

  return <textarea ref={ref} rows={1} {...props} />;
};

const InvoiceGenerator: React.FC = () => {
  // Invoice Details
  const [invoiceNo, setInvoiceNo] = useState(`INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-001`);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  // Sender (You)
  const [senderName, setSenderName] = useState('Nama Perusahaan / Freelancer');
  const [senderInfo, setSenderInfo] = useState('Jalan Sudirman No. 1, Jakarta\nNPWP: 00.000.000.0-000.000\nEmail: contact@business.com');

  // Client
  const [clientName, setClientName] = useState('Nama Klien');
  const [clientInfo, setClientInfo] = useState('Alamat Klien\nNPWP: 00.000.000.0-000.000');

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', desc: 'Jasa Konsultasi', qty: 1, price: 5000000 },
  ]);

  // Tax Config
  const [includePPN, setIncludePPN] = useState(false);
  const [includePPh23, setIncludePPh23] = useState(false);

  // Bank Details
  const [paymentInfo, setPaymentInfo] = useState('BCA 1234567890\na.n. Nama Pemilik Rekening');

  // --- Logic ---
  const subtotal = items.reduce((sum, item) => sum + (item.qty * item.price), 0);
  const ppnAmount = includePPN ? subtotal * 0.11 : 0;
  const pph23Amount = includePPh23 ? subtotal * 0.02 : 0;
  const total = subtotal + ppnAmount;
  const netReceived = total - pph23Amount;

  const handleAddItem = () => {
    setItems([...items, { id: Date.now().toString(), desc: 'Item Baru', qty: 1, price: 0 }]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length > 1) setItems(items.filter((item) => item.id !== id));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map((item) => (item.id === id ? ({ ...item, [field]: value } as InvoiceItem) : item)));
  };

  const editField = 'border-b border-slate-200/70 hover:border-slate-300 focus:border-blue-500 outline-none transition-colors print:border-0';

  return (
    <div className="max-w-5xl mx-auto font-sans text-slate-900">

      {/* EDITOR TOOLBAR */}
      <div className="no-print mb-6 max-w-[21cm] mx-auto rounded-2xl border border-slate-200/60 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 md:p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FileText size={16} className="text-blue-600 shrink-0" />
            <p className="leading-relaxed">Klik teks pada dokumen untuk mengedit.</p>
          </div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm shadow-blue-600/20 transition-colors"
          >
            <Printer size={16} />
            Cetak / PDF
          </button>
        </div>

        <div className="border-t border-slate-100 p-3 md:p-4 flex flex-col sm:flex-row gap-3 sm:gap-8">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includePPN}
              onChange={(event) => setIncludePPN(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
            />
            <span>
              <span className="block text-xs font-bold text-slate-700">PPN 11%</span>
              <span className="block text-[11px] text-slate-500">Ditambahkan ke total tagihan (11% × DPP).</span>
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={includePPh23}
              onChange={(event) => setIncludePPh23(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
            />
            <span>
              <span className="block text-xs font-bold text-slate-700">PPh 23 (info)</span>
              <span className="block text-[11px] text-slate-500">Dipotong klien dari DPP; tidak mengubah total tagihan.</span>
            </span>
          </label>
        </div>
      </div>

      {/* INVOICE PAPER */}
      <div className="invoice-preview bg-white rounded-2xl border border-slate-200/60 shadow-xl shadow-slate-200/50 min-h-[29.7cm] w-full max-w-[21cm] mx-auto p-8 md:p-16 relative print:rounded-none print:border-0 print:shadow-none print:p-[1cm] print:w-full print:max-w-none print:min-h-0 print:m-0">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
          <div className="w-full sm:w-1/2">
            <input
              type="text"
              value={senderName}
              aria-label="Nama perusahaan atau freelancer"
              onChange={(event) => setSenderName(event.target.value)}
              placeholder="Nama Perusahaan Anda"
              className={`text-xl font-black text-slate-900 w-full bg-transparent pb-1 placeholder:text-slate-300 no-print ${editField}`}
            />
            <p className="print-only text-xl font-black text-slate-900 break-words">{senderName}</p>
            <textarea
              value={senderInfo}
              aria-label="Alamat, NPWP, dan email pengirim"
              onChange={(event) => setSenderInfo(event.target.value)}
              placeholder="Alamat, NPWP, Email..."
              className="text-xs text-slate-500 w-full bg-transparent mt-2 border-l-2 border-slate-200 hover:border-slate-300 focus:border-blue-500 outline-none transition-colors resize-none h-16 pl-2 leading-relaxed no-print"
            />
            <p className="print-only whitespace-pre-wrap break-words text-xs text-slate-500 leading-relaxed mt-1">{senderInfo}</p>
          </div>

          <div className="w-full sm:w-1/3 sm:text-right">
            <h1 className="text-3xl font-black text-slate-900 tracking-[0.18em] uppercase mb-3">INVOICE</h1>
            <div className="space-y-1.5 max-w-[13rem] sm:ml-auto">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="invoice-number" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nomor</label>
                <input
                  id="invoice-number"
                  type="text"
                  value={invoiceNo}
                  onChange={(event) => setInvoiceNo(event.target.value)}
                  className={`text-xs font-bold text-slate-900 text-right bg-transparent w-32 ${editField}`}
                />
              </div>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="invoice-date" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tanggal</label>
                <input
                  id="invoice-date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className={`text-xs font-bold text-slate-900 text-right bg-transparent w-32 ${editField}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Client */}
        <div className="mb-8">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ditagihkan Kepada</h3>
          <input
            type="text"
            value={clientName}
            aria-label="Nama klien"
            onChange={(event) => setClientName(event.target.value)}
            placeholder="Nama Klien"
            className={`text-lg font-bold text-slate-900 w-full bg-transparent pb-0.5 placeholder:text-slate-300 no-print ${editField}`}
          />
          <p className="print-only text-lg font-bold text-slate-900 break-words">{clientName}</p>
          <textarea
            value={clientInfo}
            aria-label="Alamat dan NPWP klien"
            onChange={(event) => setClientInfo(event.target.value)}
            placeholder="Alamat Klien..."
            className="text-xs text-slate-500 w-full bg-transparent mt-2 border-l-2 border-slate-200 hover:border-slate-300 focus:border-blue-500 outline-none transition-colors resize-none h-12 pl-2 leading-relaxed no-print"
          />
          <p className="print-only whitespace-pre-wrap break-words text-xs text-slate-500 leading-relaxed mt-1">{clientInfo}</p>
        </div>

        {/* Items */}
        <div className="mb-6">
          <div className="invoice-table-head grid-cols-12 gap-4 border-b-2 border-slate-900 pb-2 mb-2">
            <div className="col-span-6 text-[10px] font-bold text-slate-900 uppercase tracking-wider">Deskripsi Item</div>
            <div className="col-span-2 text-[10px] font-bold text-slate-900 uppercase tracking-wider text-right">Qty</div>
            <div className="col-span-2 text-[10px] font-bold text-slate-900 uppercase tracking-wider text-right">Harga Satuan</div>
            <div className="col-span-2 text-[10px] font-bold text-slate-900 uppercase tracking-wider text-right">Total</div>
          </div>

          <div className="space-y-2 md:space-y-1">
            {items.map((item) => (
              <div key={item.id} className="invoice-item-row relative grid grid-cols-12 gap-x-3 gap-y-2 md:gap-4 items-start group border-b border-slate-100 md:border-0 pb-3 md:pb-0 print:border-0 print:pb-0">
                <div className="invoice-item-desc col-span-12 md:col-span-6">
                  <span className="md:hidden no-print block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Deskripsi</span>
                  <AutoResizeTextarea
                    value={item.desc}
                    aria-label="Deskripsi item"
                    onChange={(event) => handleItemChange(item.id, 'desc', event.target.value)}
                    placeholder="Nama Barang/Jasa"
                    className={`w-full resize-none overflow-hidden text-[13px] font-medium leading-snug text-slate-700 bg-transparent py-1 placeholder:text-slate-300 no-print ${editField}`}
                  />
                  <div className="print-only whitespace-pre-wrap break-words text-[13px] font-medium leading-snug text-slate-700 py-1">
                    {item.desc}
                  </div>
                </div>
                <div className="invoice-item-num col-span-4 md:col-span-2">
                  <span className="md:hidden no-print block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Qty</span>
                  <input
                    type="number"
                    min={0}
                    aria-label="Kuantitas item"
                    value={item.qty}
                    onChange={(event) => handleItemChange(item.id, 'qty', parseInt(event.target.value) || 0)}
                    className={`w-full text-right text-xs font-medium text-slate-700 bg-transparent py-1 ${editField}`}
                  />
                </div>
                <div className="invoice-item-num col-span-4 md:col-span-2">
                  <span className="md:hidden no-print block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Harga</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Harga satuan item"
                    value={new Intl.NumberFormat('id-ID').format(item.price)}
                    onChange={(event) => {
                      const value = parseInt(event.target.value.replace(/[^0-9]/g, '')) || 0;
                      handleItemChange(item.id, 'price', value);
                    }}
                    className={`w-full text-right text-[10px] md:text-xs font-medium text-slate-700 bg-transparent py-1 ${editField}`}
                  />
                </div>
                <div className="invoice-item-num col-span-4 md:col-span-2">
                  <span className="md:hidden no-print block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Total</span>
                  <div className="text-right text-[10px] md:text-xs font-bold text-slate-900 py-1">
                    {formatCurrency(item.qty * item.price)}
                  </div>
                </div>

                {items.length > 1 && (
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    aria-label="Hapus item"
                    title="Hapus item"
                    className="absolute -right-6 top-1 text-slate-300 hover:text-red-500 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all no-print"
                  >
                    <Trash size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={handleAddItem}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-bold transition-colors no-print"
          >
            <Plus size={13} /> Tambah Item
          </button>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-full sm:w-1/2 md:w-1/3">
            <div className="rounded-xl border border-slate-200/60 bg-slate-50/60 p-4 print:bg-transparent print:border-0 print:p-0">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Subtotal (DPP)</span>
                <span className="font-bold text-slate-700">{formatCurrency(subtotal)}</span>
              </div>

              {includePPN && (
                <div className="flex justify-between text-xs text-slate-500 mt-1.5">
                  <span>PPN 11% × DPP</span>
                  <span className="font-bold text-slate-700">{formatCurrency(ppnAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm md:text-base font-black text-slate-900 border-t-2 border-slate-900 pt-2 mt-2">
                <span>TOTAL TAGIHAN</span>
                <span>{formatCurrency(total)}</span>
              </div>

              {includePPh23 && (
                <div className="mt-2 pt-2 border-t border-dashed border-slate-300">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>PPh 23 (2%) — dipotong klien</span>
                    <span>({formatCurrency(pph23Amount)})</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-emerald-600 mt-1 no-print">
                    <span>Estimasi Diterima Bersih</span>
                    <span>{formatCurrency(netReceived)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Payment & Signature */}
        <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-6 md:gap-12 break-inside-avoid">
          <div>
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Info Pembayaran</h3>
            <textarea
              value={paymentInfo}
              aria-label="Info pembayaran"
              onChange={(event) => setPaymentInfo(event.target.value)}
              placeholder="Bank BCA 123456789 a.n Nama..."
              className="text-xs font-medium text-slate-700 w-full bg-slate-50/50 border-l-2 border-blue-500 hover:bg-blue-50 focus:bg-white outline-none transition-colors resize-none h-16 pl-2 py-1 rounded-r-md leading-relaxed no-print"
            />
            <p className="print-only whitespace-pre-wrap break-words text-xs font-medium text-slate-700 border-l-2 border-blue-500 pl-2 leading-relaxed">{paymentInfo}</p>
          </div>

          <div className="text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-10">Hormat Kami,</p>
            <div className="w-40 mx-auto border-t border-slate-300 pt-1">
              <p className="text-xs font-bold text-slate-900 text-center w-full break-words">{senderName}</p>
            </div>
          </div>
        </div>

        {/* Print Footer */}
        <div className="invoice-print-footer">
          <p className="text-[9px] text-slate-400">Generated by PajakKu Pro</p>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;
