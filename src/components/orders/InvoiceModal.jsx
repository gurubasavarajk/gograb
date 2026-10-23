import { Printer, Download, X, ShieldCheck } from 'lucide-react'
import { formatPrice } from '@/utils/format'

export default function InvoiceModal({ order, isOpen, onClose }) {
  if (!isOpen || !order) return null

  const invoiceNumber = `INV-${new Date(order.created_at || Date.now()).getFullYear()}-${(order.id || '1001').slice(0, 8).toUpperCase()}`
  const invoiceDate = new Date(order.created_at || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  const subtotal = order.total_amount ? Number(order.total_amount) / 1.18 : 0
  const totalTax = Number(order.total_amount || 0) - subtotal
  const cgst = totalTax / 2
  const sgst = totalTax / 2

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 border border-slate-200 rounded-3xl max-w-2xl w-full p-8 shadow-2xl space-y-6 my-8 animate-fade-in print:p-0 print:border-none print:shadow-none">
        
        {/* Actions bar (hidden in print) */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
              <ShieldCheck size={18} />
            </span>
            <span className="text-xs font-bold text-slate-700">Official GST Tax Invoice</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Printer size={14} />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Tax Invoice Document Content ── */}
        <div className="space-y-6">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-emerald-700">GoGrab</h1>
              <p className="text-[11px] text-slate-500">Hyperlocal Multi-Vendor Marketplace</p>
              <p className="text-[10px] text-slate-400 mt-1">Platform Facilitator GSTIN: 29AABCG0123P1Z2</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs font-bold uppercase tracking-wider">
                TAX INVOICE
              </span>
              <p className="text-xs font-mono font-bold mt-2 text-slate-800">Invoice: {invoiceNumber}</p>
              <p className="text-[11px] text-slate-500">Date: {invoiceDate}</p>
            </div>
          </div>

          {/* Parties Grid (Seller & Buyer) */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            {/* Sold By */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px] tracking-wider">Sold By (Seller):</p>
              <p className="font-bold text-slate-900">{order.vendor?.business_name || 'Verified Merchant Store'}</p>
              <p className="text-slate-600">Vendor ID: {order.vendor?.vendor_id || 'VND-GOGRAB'}</p>
              <p className="text-slate-600">GSTIN: {order.vendor?.gstin || '29ABCDE1234F1Z5'}</p>
              <p className="text-slate-600">State / Code: Karnataka (29)</p>
            </div>

            {/* Billed To */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-slate-500 uppercase text-[10px] tracking-wider">Billed To (Customer):</p>
              <p className="font-bold text-slate-900">{order.customer?.full_name || 'Customer'}</p>
              <p className="text-slate-600">{order.delivery_address?.line1 || 'Registered Customer Address'}</p>
              <p className="text-slate-600">{order.delivery_address?.city || 'Bangalore'}, PIN {order.delivery_address?.pincode || '560001'}</p>
              <p className="text-slate-600">Payment: {order.payment_method?.toUpperCase() || 'PAID VIA CASHFREE'}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 font-bold text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Item & Description</th>
                  <th className="py-2 px-3 text-center">Qty</th>
                  <th className="py-2 px-3 text-right">Unit Price</th>
                  <th className="py-2 px-3 text-right">Taxable Val</th>
                  <th className="py-2 px-3 text-right">GST (18%)</th>
                  <th className="py-2 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items && order.items.length > 0 ? (
                  order.items.map((it, idx) => {
                    const price = Number(it.unit_price || it.price || 0)
                    const itemTaxable = price / 1.18
                    const itemTax = price - itemTaxable
                    return (
                      <tr key={idx}>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900">{it.product?.name || 'Local Catalog Item'}</p>
                          <span className="text-[10px] text-slate-400 font-mono">HSN: 8517</span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">{it.quantity || 1}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{formatPrice(price)}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{formatPrice(itemTaxable)}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{formatPrice(itemTax)}</td>
                        <td className="py-2.5 px-3 text-right font-bold font-mono">{formatPrice(price * (it.quantity || 1))}</td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">Marketplace Order Package</td>
                    <td className="py-2.5 px-3 text-center font-mono">1</td>
                    <td className="py-2.5 px-3 text-right font-mono">{formatPrice(order.total_amount)}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{formatPrice(subtotal)}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{formatPrice(totalTax)}</td>
                    <td className="py-2.5 px-3 text-right font-bold font-mono">{formatPrice(order.total_amount)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown & Grand Total */}
          <div className="flex justify-between items-start text-xs pt-2">
            <div className="space-y-1 text-slate-500 max-w-xs text-[10px]">
              <p>• Tax is charged under GST composite and regular rates.</p>
              <p>• CGST: 9.0% | SGST: 9.0% (Intra-state supply)</p>
              <p>• This is a computer-generated tax invoice verified by GoGrab PG escrow.</p>
            </div>

            <div className="w-56 space-y-1 text-right">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Amount:</span>
                <span className="font-mono">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST (9%):</span>
                <span className="font-mono">{formatPrice(cgst)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST (9%):</span>
                <span className="font-mono">{formatPrice(sgst)}</span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 border-t border-slate-200 pt-2 mt-1">
                <span>Grand Total:</span>
                <span className="text-emerald-700 font-mono">{formatPrice(order.total_amount)}</span>
              </div>
            </div>
          </div>

          {/* Footer Signature */}
          <div className="flex justify-between items-end border-t border-slate-200 pt-6 text-[11px] text-slate-400">
            <div>
              <p>Thank you for supporting small regional enterprises!</p>
              <p className="text-[10px]">Support: help@gograb.in | www.gograb.in</p>
            </div>
            <div className="text-right">
              <div className="h-8 border-b border-dashed border-slate-400 mb-1 w-36 ml-auto" />
              <p className="font-bold text-slate-700">Authorized Signatory</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}
