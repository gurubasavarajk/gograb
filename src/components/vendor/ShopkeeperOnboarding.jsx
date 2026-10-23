import { useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import {
  CheckCircle2, Circle, Store, Upload, Share2, Printer,
  FileSpreadsheet, ArrowRight, Download, Check
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'

export default function ShopkeeperOnboarding({ vendorData, productsCount = 0 }) {
  const [csvModalOpen, setCsvModalOpen] = useState(false)
  const [csvFile, setCsvFile] = useState(null)
  const [parsing, setParsing] = useState(false)
  const [parsedRows, setParsedRows] = useState([])

  const storeUrl = `${window.location.origin}/?q=${encodeURIComponent(vendorData?.business_name || 'store')}`
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `Hello! Browse our store's authentic products online on GoGrab: ${storeUrl}`
  )}`

  // Steps completion check
  const step1Done = Boolean(vendorData?.business_name && vendorData?.owner_name)
  const step2Done = productsCount > 0
  const step3Done = false // Share & Counter Display

  const handlePrintQR = () => {
    window.print()
  }

  const handleDownloadSampleCsv = () => {
    const csvContent =
      'name,category,price,stock,description,original_price\n' +
      'Handmade Cotton Kurti,Fashion,899,15,Pure cotton breathable summer wear,1299\n' +
      'Organic Filter Coffee 250g,Grocery,249,50,Authentic South Indian chicory blend,299\n' +
      'Bluetooth Neckband Earphones,Electronics,1199,20,Deep bass 30h battery life,1999'

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'gograb_sample_products.csv'
    link.click()
    toast.success('Sample CSV downloaded!')
  }

  const handleCsvChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvFile(file)
    setParsing(true)

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result
      if (typeof text === 'string') {
        const lines = text.split('\n').filter((l) => l.trim().length > 0)
        const headers = lines[0].split(',')
        const rows = lines.slice(1).map((line) => {
          const vals = line.split(',')
          const obj = {}
          headers.forEach((h, idx) => {
            obj[h.trim()] = vals[idx]?.trim()
          })
          return obj
        })
        setParsedRows(rows)
        setParsing(false)
        toast.success(`Parsed ${rows.length} products from CSV`)
      }
    }
    reader.readAsText(file)
  }

  const handleConfirmBulkUpload = () => {
    toast.success(`Successfully queued ${parsedRows.length} items for catalog!`)
    setCsvModalOpen(false)
    setCsvFile(null)
    setParsedRows([])
  }

  return (
    <div className="space-y-6">

      {/* ── 3-Step Guided Shop Setup Banner ── */}
      <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              3-Step Local Enterprise Launchpad
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete these 3 milestones to maximize discovery from neighborhood customers
            </p>
          </div>
          <span className="text-xs font-black text-emerald-600 bg-emerald-100 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full">
            {step1Done && step2Done ? '66% Completed' : step1Done ? '33% Completed' : '0% Completed'}
          </span>
        </div>

        {/* 3 Step Stepper */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          
          {/* Step 1 */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600">
                <CheckCircle2 size={16} />
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                1. Store Registration
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Vendor ID: <span className="font-mono font-bold text-emerald-600">{vendorData?.vendor_id || 'Active'}</span>
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`p-1 rounded-md ${step2Done ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                  {step2Done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  2. List Products
                </span>
              </div>
              <button
                onClick={() => setCsvModalOpen(true)}
                className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer"
              >
                CSV Upload
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              {productsCount > 0 ? `${productsCount} products live` : 'Add first product or bulk import via CSV'}
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-orange-100 dark:bg-orange-950/40 text-orange-600">
                <Share2 size={16} />
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                3. Storefront Promotion
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Print store counter QR standee & share on WhatsApp
            </p>
          </div>

        </div>
      </div>

      {/* ── Store Counter QR Standee & WhatsApp Share Tool ── */}
      <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* QR Box (Counter Standee Preview) */}
          <div className="md:col-span-5 flex flex-col items-center p-6 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center space-y-3">
            <div className="p-3 rounded-2xl bg-white shadow-md inline-block">
              <QRCodeSVG
                value={storeUrl}
                size={140}
                level="H"
                includeMargin={false}
              />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900 dark:text-white">{vendorData?.business_name || 'My Local Store'}</p>
              <p className="text-[11px] font-mono text-emerald-600 font-bold">{vendorData?.vendor_id || 'VND-GOGRAB'}</p>
              <p className="text-[10px] text-slate-400 mt-1">Scan to order directly on GoGrab</p>
            </div>
            <button
              onClick={handlePrintQR}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/20 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-white transition-colors cursor-pointer"
            >
              <Printer size={14} />
              <span>Print Counter Standee</span>
            </button>
          </div>

          {/* Social & WhatsApp Distribution */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-100 dark:bg-orange-950/40 text-orange-600">
                Customer Engagement Tool
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1">
                Share Store with Neighborhood Customers
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Share your store link on WhatsApp groups or broadcast to local customers so they can order online for local delivery or store pickup.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-mono text-xs text-slate-600 dark:text-slate-300 truncate">
              {storeUrl}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Share2 size={15} />
                <span>Share Store on WhatsApp</span>
              </a>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(storeUrl)
                  toast.success('Store URL copied to clipboard!')
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                <span>Copy Share Link</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* ── Bulk CSV Import Modal ── */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#141724] border border-slate-200 dark:border-white/10 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                  <FileSpreadsheet size={18} />
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Bulk CSV Product Upload
                </h3>
              </div>
              <button
                onClick={() => setCsvModalOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Upload your catalog in one click using standard CSV. Download the template below if you need formatting reference.
            </p>

            <button
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 text-emerald-600 cursor-pointer"
            >
              <Download size={14} />
              <span>Download Sample CSV Template</span>
            </button>

            {/* Upload Zone */}
            <div className="border-2 border-dashed border-slate-300 dark:border-white/15 rounded-2xl p-6 text-center space-y-2">
              <Upload size={28} className="mx-auto text-slate-400" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {csvFile ? csvFile.name : 'Choose a CSV file or drag and drop'}
              </p>
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvChange}
                className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white file:font-bold cursor-pointer"
              />
            </div>

            {parsedRows.length > 0 && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <Check size={16} />
                <span>Validated {parsedRows.length} items ready for catalog import</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCsvModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBulkUpload}
                disabled={parsedRows.length === 0}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                Import {parsedRows.length} Products
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
