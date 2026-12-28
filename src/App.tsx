import { useMemo, useState } from 'react';

type DocMode = 'invoice' | 'payroll';

interface LineItem {
  id: number;
  description: string;
  qty: number;
  rate: number;
}

const fmtMoney = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export default function App() {
  const [mode, setMode] = useState<DocMode>('invoice');
  const [docNumber, setDocNumber] = useState('INV-2026-001');
  const [docDate, setDocDate] = useState('2026-12-27');
  const [issuer, setIssuer] = useState('Jorge De la Rosa Díaz');
  const [recipient, setRecipient] = useState('Acme Software Corp.');
  const [taxRate, setTaxRate] = useState(16);
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, description: 'Full Stack .NET & React Development', qty: 40, rate: 55 },
    { id: 2, description: 'SQL Server Query Optimization', qty: 10, rate: 65 },
  ]);

  function switchMode(next: DocMode) {
    setMode(next);
    if (next === 'invoice') {
      setDocNumber('INV-2026-001');
      setTaxRate(16);
      setItems([
        { id: 1, description: 'Full Stack .NET & React Development', qty: 40, rate: 55 },
        { id: 2, description: 'SQL Server Query Optimization', qty: 10, rate: 65 },
      ]);
    } else {
      setDocNumber('PAY-2026-12');
      setTaxRate(18);
      setItems([
        { id: 1, description: 'Base Monthly Salary', qty: 1, rate: 3200 },
        { id: 2, description: 'Performance Bonus', qty: 1, rate: 450 },
      ]);
    }
  }

  function addItem() {
    setItems((prev) => [...prev, { id: Date.now(), description: 'New item', qty: 1, rate: 100 }]);
  }

  function updateItem(id: number, field: keyof LineItem, value: string | number) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  }

  function removeItem(id: number) {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  }

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + it.qty * it.rate, 0);
    const adjustment = subtotal * (taxRate / 100);
    const total = mode === 'invoice' ? subtotal + adjustment : subtotal - adjustment;
    return { subtotal, adjustment, total };
  }, [items, taxRate, mode]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">PDF</div>
            <span className="text-base font-semibold tracking-tight">DocGen Invoice & Payroll</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => switchMode('invoice')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'invoice' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Invoice
            </button>
            <button
              onClick={() => switchMode('payroll')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === 'payroll' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Payroll Slip
            </button>
            <button
              onClick={() => window.print()}
              className="ml-2 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-5">
        {/* Editor Panel */}
        <section className="no-print space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">
            {mode === 'invoice' ? 'Invoice Details' : 'Payroll Details'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500">Document #</label>
              <input
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Date</label>
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">{mode === 'invoice' ? 'From (Issuer)' : 'Employer'}</label>
            <input
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">{mode === 'invoice' ? 'Bill To (Client)' : 'Employee'}</label>
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-slate-900"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">
              {mode === 'invoice' ? `Tax Rate (${taxRate}%)` : `Deductions / Withholding (${taxRate}%)`}
            </label>
            <input
              type="range"
              min={0}
              max={35}
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              className="mt-1 w-full accent-slate-900"
            />
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                {mode === 'invoice' ? 'Line Items' : 'Earnings'}
              </span>
              <button onClick={addItem} className="text-xs font-semibold text-emerald-700 hover:text-emerald-600">
                + Add Row
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2">
                  <input
                    value={item.description}
                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                    className="col-span-6 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value) || 0)}
                    className="col-span-2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, 'rate', Number(e.target.value) || 0)}
                    className="col-span-3 rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none"
                  />
                  <button
                    onClick={() => removeItem(item.id)}
                    className="col-span-1 text-xs text-rose-500 hover:text-rose-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Printable Document Preview */}
        <section className="print-sheet rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-3">
          <div className="flex items-start justify-between border-b border-slate-200 pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                {mode === 'invoice' ? 'Invoice' : 'Payroll Statement'}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">{docNumber}</h1>
              <p className="text-xs text-slate-500">Issued: {docDate}</p>
            </div>
            <div className="text-right text-xs text-slate-600">
              <p className="font-semibold text-slate-900">{issuer}</p>
              <p className="mt-3 text-slate-500">{mode === 'invoice' ? 'Bill To:' : 'Employee:'}</p>
              <p className="font-semibold text-slate-900">{recipient}</p>
            </div>
          </div>

          <table className="mt-6 w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Description</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 text-slate-800">{item.description}</td>
                  <td className="py-3 text-right text-slate-600">{item.qty}</td>
                  <td className="py-3 text-right text-slate-600">{fmtMoney(item.rate)}</td>
                  <td className="py-3 text-right font-medium text-slate-900">{fmtMoney(item.qty * item.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-8 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>{mode === 'invoice' ? 'Subtotal' : 'Gross Pay'}</span>
                <span>{fmtMoney(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{mode === 'invoice' ? `Tax (${taxRate}%)` : `Deductions (${taxRate}%)`}</span>
                <span>{mode === 'invoice' ? '+' : '−'}{fmtMoney(totals.adjustment)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>{mode === 'invoice' ? 'Total Due' : 'Net Pay'}</span>
                <span className="text-emerald-700">{fmtMoney(totals.total)}</span>
              </div>
            </div>
          </div>

          <p className="mt-12 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">
            Generated with DocGen · Ready to print or save as PDF.
          </p>
        </section>
      </main>
    </div>
  );
}
