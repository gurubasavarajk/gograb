import { useState } from 'react'
import { Upload, Download, AlertCircle, CheckCircle2, X, RefreshCw, FileText } from 'lucide-react'
import { bulkImportProducts, downloadCsvTemplate } from '@/api/productsApi'
import toast from 'react-hot-toast'

export default function BulkImportModal({ isOpen, onClose, vendorId, onSuccess }) {
  const [file, setFile] = useState(null)
  const [csvContent, setCsvContent] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [report, setReport] = useState(null)

  if (!isOpen) return null

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0]
    if (!selected) return

    if (!selected.name.endsWith('.csv') && selected.type !== 'text/csv') {
      toast.error('Please upload a valid .csv file')
      return
    }

    setFile(selected)
    setReport(null)

    const reader = new FileReader()
    reader.onload = (event) => {
      setCsvContent(event.target?.result || '')
    }
    reader.readAsText(selected)
  }

  const handleStartImport = async () => {
    if (!csvContent) {
      toast.error('Please choose a CSV file first')
      return
    }

    setIsProcessing(true)
    toast.loading('Processing catalog rows...', { id: 'import' })

    try {
      const res = await bulkImportProducts(csvContent, vendorId)
      toast.dismiss('import')

      if (res.error) {
        toast.error(res.error)
        setReport(res)
      } else {
        setReport(res)
        if (res.created > 0) {
          toast.success(`Successfully imported ${res.created} products as drafts!`)
          if (onSuccess) onSuccess()
        } else {
          toast.error('No products could be imported. Review row errors below.')
        }
      }
    } catch (err) {
      toast.dismiss('import')
      toast.error(err.message || 'Bulk import failed')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReset = () => {
    setFile(null)
    setCsvContent('')
    setReport(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2DCCB] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E8E0CC]/60 flex items-center justify-center text-[#254336]">
              <Upload size={20} />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-[#1F2A24]">Bulk Product Import</h2>
              <p className="text-xs text-[#6B7A70]">Upload a CSV catalog of up to 200 items into Drafts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#E2DCCB] hover:bg-[#E8E0CC]/50 flex items-center justify-center text-[#6B7A70] hover:text-[#1F2A24] cursor-pointer transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto py-5 space-y-5 text-xs flex-1 pr-1">
          
          {/* Instructions & Template Download */}
          <div className="bg-white border border-[#E2DCCB] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-bold text-[#1F2A24] flex items-center gap-1.5">
                <FileText size={14} className="text-[#6B8F71]" />
                Use Standard Go Grab CSV Format
              </p>
              <p className="text-[11px] text-[#6B7A70] mt-0.5">
                Columns: name, category, brand, selling_price, mrp, stock_quantity, inventory_mode, sku, description, image_url
              </p>
            </div>
            <button
              type="button"
              onClick={downloadCsvTemplate}
              className="py-2 px-3.5 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white transition-all font-bold text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download size={13} />
              <span>Download Template</span>
            </button>
          </div>

          {/* File Picker Zone */}
          {!report && (
            <div className="border-2 border-dashed border-[#D1C7B7] hover:border-[#254336] rounded-2xl p-8 text-center bg-white/60 transition-colors">
              <input
                type="file"
                id="csv-file-input"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="csv-file-input"
                className="flex flex-col items-center justify-center cursor-pointer space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F4F1E8] flex items-center justify-center text-[#254336]">
                  <Upload size={24} />
                </div>
                {file ? (
                  <div>
                    <p className="font-bold text-sm text-[#254336]">{file.name}</p>
                    <p className="text-[11px] text-[#6B7A70] mt-0.5">
                      {(file.size / 1024).toFixed(1)} KB • Ready for verification
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-bold text-sm text-[#1F2A24]">Click to select or drag CSV file</p>
                    <p className="text-[11px] text-[#6B7A70] mt-0.5">Maximum 200 rows per catalog upload</p>
                  </div>
                )}
              </label>
            </div>
          )}

          {/* Import Report Section */}
          {report && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white border border-[#E2DCCB] rounded-2xl p-3.5">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#6B7A70]">Total Rows</p>
                  <p className="font-serif text-xl font-bold text-[#1F2A24] mt-0.5">{report.total}</p>
                </div>
                <div className="bg-[#EBF3ED] border border-[#BBD8C3] rounded-2xl p-3.5">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#2E6F40]">Imported</p>
                  <p className="font-serif text-xl font-bold text-[#2E6F40] mt-0.5">{report.created}</p>
                </div>
                <div className="bg-[#FAF0E6] border border-[#E8C5AF] rounded-2xl p-3.5">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#8C3D2B]">Errors / Skipped</p>
                  <p className="font-serif text-xl font-bold text-[#8C3D2B] mt-0.5">{report.skipped}</p>
                </div>
              </div>

              {/* Errors List */}
              {report.errors?.length > 0 && (
                <div className="bg-white border border-[#E8C5AF] rounded-2xl p-4 space-y-2">
                  <p className="font-bold text-[#8C3D2B] flex items-center gap-1.5">
                    <AlertCircle size={14} />
                    <span>Row Validation Report ({report.errors.length} issues)</span>
                  </p>
                  <div className="max-h-48 overflow-y-auto divide-y divide-[#F4F1E8] text-[11px]">
                    {report.errors.map((err, i) => (
                      <div key={i} className="py-2 flex items-start justify-between gap-3">
                        <div>
                          <span className="font-bold text-[#1F2A24]">Row {err.row}: </span>
                          <span className="text-[#6B7A70] italic">"{err.name}"</span>
                        </div>
                        <span className="text-[#8C3D2B] font-medium text-right">{err.error}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-[#E2DCCB] flex items-center justify-between gap-3 shrink-0">
          {report ? (
            <button
              type="button"
              onClick={handleReset}
              className="py-2.5 px-4 rounded-xl border border-[#E2DCCB] hover:bg-[#E8E0CC]/50 text-[#1F2A24] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Upload Another File</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl border border-[#E2DCCB] hover:bg-[#E8E0CC]/50 text-[#6B7A70] font-bold text-xs cursor-pointer"
            >
              Cancel
            </button>
          )}

          {!report ? (
            <button
              type="button"
              disabled={!file || isProcessing}
              onClick={handleStartImport}
              className="py-2.5 px-5 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs shadow-soft transition-all flex items-center gap-2 cursor-pointer disabled:bg-stone-300"
            >
              {isProcessing ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  <span>Validating & Creating Drafts...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  <span>Import {file ? file.name : 'Products'}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 rounded-xl bg-[#254336] text-white font-bold text-xs shadow-soft cursor-pointer"
            >
              Done
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
