import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Save, Upload, Plus, Trash2, ArrowLeft, ArrowRight,
  Star, Info, RefreshCw, X, Tag, Sparkles
} from 'lucide-react'
import { FIXED_CATEGORIES, FALLBACK_SUBCATEGORIES } from '@/constants/categories'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabaseClient'
import { uploadProductImage } from '@/api/productsApi'
import { detailedProductSchema } from '@/lib/validators'
import { sanitizePlain } from '@/utils/sanitize'
import toast from 'react-hot-toast'

export default function ProductEditorForm({
  initialData = null,
  isEdit = false,
  onSave,
  isSubmitting = false,
}) {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const fileInputRef = useRef(null)

  const defaultCategory = FIXED_CATEGORIES[0]
  const defaultSubcategory = FALLBACK_SUBCATEGORIES[defaultCategory]?.[0] || 'Bouquets'

  const [form, setForm] = useState({
    name: '',
    brand: '',
    category: defaultCategory,
    subcategory: defaultSubcategory,
    category_id: null,
    subcategory_id: null,
    short_description: '',
    description: '',
    tags: [],
    tagInput: '',
    selling_price: '',
    mrp: '',
    gst_percent: 0,
    hsn_code: '',
    unit: 'piece',
    pack_size: '',
    inventory_mode: 'ready_stock',
    stock_quantity: 10,
    low_stock_threshold: 5,
    capacity_per_period: '',
    capacity_period: 'per day',
    preparation_days: 1,
    sku: '',
    min_order_qty: 1,
    max_order_qty: 50,
    weight_grams: '',
    length_cm: '',
    width_cm: '',
    height_cm: '',
    offers_pickup: true,
    offers_delivery: true,
    cod_available: true,
    shipping_fee_type: 'free',
    flat_shipping_fee: 0,
    is_returnable: false,
    return_window_days: 7,
    warranty_info: '',
    status: 'draft',
    images: [],
    variants: [],
    attributes: [
      { key: 'Material', value: '' },
      { key: 'Country of Origin', value: 'India' },
    ],
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isDirty, setIsDirty] = useState(false)
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false)

  // Dynamic category support with graceful code fallback
  const [categoriesList, setCategoriesList] = useState([])
  const [subcategoriesMap, setSubcategoriesMap] = useState({})
  const [usingFallbackCategories, setUsingFallbackCategories] = useState(false)

  const DRAFT_STORAGE_KEY = `gograb_vendor_product_draft_${user?.id || 'default'}`

  // ── Fetch Categories from Database or Fallback ────────────────────────────
  useEffect(() => {
    let isMounted = true
    async function fetchDbCategories() {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')

        if (error || !data || data.length === 0) {
          if (isMounted) setUsingFallbackCategories(true)
          return
        }

        const roots = data.filter(c => !c.parent_id)
        if (roots.length === 0) {
          if (isMounted) setUsingFallbackCategories(true)
          return
        }

        const subMap = {}
        data.forEach(c => {
          if (c.parent_id) {
            const parent = data.find(p => p.id === c.parent_id)
            const parentName = parent ? parent.name : 'Other'
            if (!subMap[parentName]) subMap[parentName] = []
            subMap[parentName].push(c)
          }
        })

        if (isMounted) {
          setCategoriesList(roots)
          setSubcategoriesMap(subMap)
          setUsingFallbackCategories(false)
        }
      } catch {
        if (isMounted) setUsingFallbackCategories(true)
      }
    }
    fetchDbCategories()
    return () => { isMounted = false }
  }, [])

  // ── Populate Initial Data for Edit Mode ──────────────────────────────────
  useEffect(() => {
    if (initialData) {
      const initCat = initialData.category || FIXED_CATEGORIES[0]
      const initSub = initialData.subcategory || (FALLBACK_SUBCATEGORIES[initCat]?.[0] || 'Bouquets')
      setForm({
        name: initialData.name || '',
        brand: initialData.brand || '',
        category: initCat,
        subcategory: initSub,
        category_id: initialData.category_id || null,
        subcategory_id: initialData.subcategory_id || null,
        short_description: initialData.short_description || '',
        description: initialData.description || '',
        tags: Array.isArray(initialData.tags) ? initialData.tags : [],
        tagInput: '',
        selling_price: initialData.selling_price != null ? String(initialData.selling_price) : (initialData.price != null ? String(initialData.price) : ''),
        mrp: initialData.mrp != null ? String(initialData.mrp) : (initialData.original_price != null ? String(initialData.original_price) : ''),
        gst_percent: initialData.gst_percent != null ? Number(initialData.gst_percent) : 0,
        hsn_code: initialData.hsn_code || '',
        unit: initialData.unit || 'piece',
        pack_size: initialData.pack_size || '',
        inventory_mode: initialData.inventory_mode || 'ready_stock',
        stock_quantity: initialData.stock_quantity != null ? initialData.stock_quantity : (initialData.stock != null ? initialData.stock : 10),
        low_stock_threshold: initialData.low_stock_threshold || 5,
        capacity_per_period: initialData.capacity_per_period != null ? String(initialData.capacity_per_period) : '',
        capacity_period: initialData.capacity_period || 'per day',
        preparation_days: initialData.preparation_days != null ? initialData.preparation_days : 1,
        sku: initialData.sku || '',
        min_order_qty: initialData.min_order_qty || 1,
        max_order_qty: initialData.max_order_qty || 50,
        weight_grams: initialData.weight_grams != null ? String(initialData.weight_grams) : '',
        length_cm: initialData.length_cm != null ? String(initialData.length_cm) : '',
        width_cm: initialData.width_cm != null ? String(initialData.width_cm) : '',
        height_cm: initialData.height_cm != null ? String(initialData.height_cm) : '',
        offers_pickup: initialData.offers_pickup ?? (initialData.pickup_available ?? true),
        offers_delivery: initialData.offers_delivery ?? (initialData.delivery_available ?? true),
        cod_available: initialData.cod_available ?? true,
        shipping_fee_type: initialData.shipping_fee_type || 'free',
        flat_shipping_fee: initialData.flat_shipping_fee != null ? Number(initialData.flat_shipping_fee) : 0,
        is_returnable: initialData.is_returnable ?? false,
        return_window_days: initialData.return_window_days || 7,
        warranty_info: initialData.warranty_info || '',
        status: initialData.status || (initialData.is_active ? 'active' : 'draft'),
        images: Array.isArray(initialData.product_images) && initialData.product_images.length > 0
          ? initialData.product_images.map(img => ({
              id: img.id,
              public_url: img.public_url,
              storage_path: img.storage_path,
              alt_text: img.alt_text,
              is_primary: Boolean(img.is_primary),
            }))
          : (Array.isArray(initialData.images) && initialData.images.length > 0
              ? initialData.images.map((url, i) => ({ public_url: url, is_primary: i === 0 }))
              : (initialData.image_url ? [{ public_url: initialData.image_url, is_primary: true }] : [])),
        variants: Array.isArray(initialData.product_variants)
          ? initialData.product_variants.map(v => ({
              id: v.id,
              name: v.name,
              sku: v.sku || '',
              mrp: v.mrp || '',
              selling_price: v.selling_price || '',
              stock_quantity: v.stock_quantity ?? 0,
              is_active: v.is_active ?? true,
            }))
          : [],
        attributes: Array.isArray(initialData.product_attributes) && initialData.product_attributes.length > 0
          ? initialData.product_attributes.map(a => ({ key: a.key, value: a.value }))
          : [
              { key: 'Material', value: '' },
              { key: 'Country of Origin', value: 'India' },
            ],
      })
    } else if (!isEdit) {
      // Check for saved draft in localStorage
      try {
        const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY)
        if (savedDraft) {
          const parsed = JSON.parse(savedDraft)
          if (parsed && parsed.name) {
            setForm(prev => ({ ...prev, ...parsed }))
            setHasRestoredDraft(true)
            toast('Restored your previously saved product draft', { icon: '📝' })
          }
        }
      } catch {
        // ignore parse errors
      }
    }
  }, [initialData, isEdit])

  // ── Autosave Draft to localStorage ─────────────────────────────────────────
  useEffect(() => {
    if (isEdit) return // Only autosave drafts for new products
    if (!isDirty) return

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form))
      } catch {
        // storage quota exceeded or disabled
      }
    }, 1500)

    return () => clearTimeout(timer)
  }, [form, isDirty, isEdit])

  // ── Warn before leaving with unsaved changes ──────────────────────────────
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  const updateField = (field, value) => {
    setIsDirty(true)
    setForm(prev => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  // ── Category & Subcategory Handlers ──────────────────────────────────────
  const categoryOptions = (!usingFallbackCategories && categoriesList.length > 0)
    ? categoriesList.map(c => c.name)
    : FIXED_CATEGORIES

  const subcategoryOptions = (!usingFallbackCategories && categoriesList.length > 0)
    ? (subcategoriesMap[form.category]?.map(s => s.name) || [])
    : (FALLBACK_SUBCATEGORIES[form.category] || [])

  const handleCategoryChange = (e) => {
    const newCat = e.target.value
    let newCatId = null
    let newSubcat = ''
    let newSubcatId = null

    if (!usingFallbackCategories && categoriesList.length > 0) {
      const matched = categoriesList.find(c => c.name === newCat)
      newCatId = matched?.id || null
      const subs = subcategoriesMap[newCat] || []
      if (subs.length > 0) {
        newSubcat = subs[0].name
        newSubcatId = subs[0].id
      }
    } else {
      const fallbackSubs = FALLBACK_SUBCATEGORIES[newCat] || []
      newSubcat = fallbackSubs[0] || ''
    }

    setIsDirty(true)
    setForm(prev => ({
      ...prev,
      category: newCat,
      category_id: newCatId,
      subcategory: newSubcat,
      subcategory_id: newSubcatId,
    }))
    if (fieldErrors.category) {
      setFieldErrors(prev => ({ ...prev, category: undefined }))
    }
    if (fieldErrors.subcategory) {
      setFieldErrors(prev => ({ ...prev, subcategory: undefined }))
    }
  }

  const handleSubcategoryChange = (e) => {
    const newSub = e.target.value
    let newSubId = null
    if (!usingFallbackCategories && form.category && subcategoriesMap[form.category]) {
      const matched = subcategoriesMap[form.category].find(s => s.name === newSub)
      newSubId = matched?.id || null
    }
    setIsDirty(true)
    setForm(prev => ({
      ...prev,
      subcategory: newSub,
      subcategory_id: newSubId,
    }))
    if (fieldErrors.subcategory) {
      setFieldErrors(prev => ({ ...prev, subcategory: undefined }))
    }
  }

  const SPECIFICATION_SUGGESTIONS = [
    { key: 'Material', defaultValue: '' },
    { key: 'Colour', defaultValue: '' },
    { key: 'Ingredients', defaultValue: '' },
    { key: 'Shelf life', defaultValue: '' },
    { key: 'Country of Origin', defaultValue: 'India' },
    { key: 'Care instructions', defaultValue: '' },
  ]

  const handleAddSuggestedSpec = (key, defaultValue = '') => {
    if (form.attributes.some(a => a.key.toLowerCase() === key.toLowerCase())) {
      toast('Specification row already present below', { icon: 'ℹ️' })
      return
    }
    updateField('attributes', [...form.attributes, { key, value: defaultValue }])
  }

  // ── Tag Handlers ──────────────────────────────────────────────────────────
  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const newTag = form.tagInput.trim().replace(/^,+|,+$/g, '')
      if (newTag && !form.tags.includes(newTag)) {
        if (form.tags.length >= 20) {
          toast.error('Maximum 20 tags allowed')
          return
        }
        updateField('tags', [...form.tags, newTag])
        updateField('tagInput', '')
      }
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    updateField('tags', form.tags.filter(t => t !== tagToRemove))
  }

  // ── Image Handlers (Max 8, Client WebP Compression, Reordering) ────────────
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    if (form.images.length + files.length > 8) {
      toast.error(`You can upload a maximum of 8 images. (${form.images.length} already uploaded)`)
      return
    }

    setIsUploadingImage(true)
    toast.loading('Optimizing and uploading image(s)...', { id: 'img-upload' })

    const newImages = [...form.images]

    for (const file of files) {
      const res = await uploadProductImage(file, {
        vendorUserId: user?.id || 'vendor',
        productId: initialData?.id || 'draft',
      })

      if (res.error) {
        toast.error(`Failed to upload ${file.name}: ${res.error}`)
      } else if (res.data) {
        newImages.push({
          storage_path: res.data.storagePath,
          public_url: res.data.publicUrl,
          alt_text: form.name || 'Product Image',
          is_primary: newImages.length === 0,
        })
      }
    }

    toast.dismiss('img-upload')
    setIsUploadingImage(false)
    updateField('images', newImages)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSetPrimaryImage = (index) => {
    const updated = form.images.map((img, i) => ({
      ...img,
      is_primary: i === index,
    }))
    // Move primary image to the first slot
    const [primary] = updated.splice(index, 1)
    updated.unshift(primary)
    updateField('images', updated)
    toast.success('Primary display image set!')
  }

  const handleMoveImage = (index, direction) => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= form.images.length) return

    const updated = [...form.images]
    const temp = updated[index]
    updated[index] = updated[targetIdx]
    updated[targetIdx] = temp

    // Preserve first as primary
    updated.forEach((img, i) => {
      img.is_primary = i === 0
    })

    updateField('images', updated)
  }

  const handleDeleteImage = (index) => {
    const updated = form.images.filter((_, i) => i !== index)
    if (updated.length > 0 && !updated.some(img => img.is_primary)) {
      updated[0].is_primary = true
    }
    updateField('images', updated)
  }

  // ── Variant Builder Handlers ──────────────────────────────────────────────
  const handleAddVariant = () => {
    const newVariant = {
      name: '',
      sku: form.sku ? `${form.sku}-V${form.variants.length + 1}` : '',
      mrp: form.mrp || form.selling_price || '',
      selling_price: form.selling_price || '',
      stock_quantity: 5,
      is_active: true,
    }
    updateField('variants', [...form.variants, newVariant])
  }

  const handleUpdateVariant = (index, field, value) => {
    const updated = [...form.variants]
    updated[index] = { ...updated[index], [field]: value }
    updateField('variants', updated)
  }

  const handleRemoveVariant = (index) => {
    updateField('variants', form.variants.filter((_, i) => i !== index))
  }

  // ── Specification Attributes Handlers ─────────────────────────────────────
  const handleAddAttribute = () => {
    updateField('attributes', [...form.attributes, { key: '', value: '' }])
  }

  const handleUpdateAttribute = (index, field, value) => {
    const updated = [...form.attributes]
    updated[index] = { ...updated[index], [field]: value }
    updateField('attributes', updated)
  }

  const handleRemoveAttribute = (index) => {
    updateField('attributes', form.attributes.filter((_, i) => i !== index))
  }

  // ── Live Discount Calculation ─────────────────────────────────────────────
  const sellingPriceNum = Number(form.selling_price) || 0
  const mrpNum = Number(form.mrp) || 0
  const discountPercent = mrpNum > sellingPriceNum && mrpNum > 0
    ? Math.round(((mrpNum - sellingPriceNum) / mrpNum) * 100)
    : 0

  // ── Form Submission ───────────────────────────────────────────────────────
  const handleSubmitWithStatus = async (targetStatus) => {
    setFieldErrors({})

    // If publishing to active store, block if vendor profile is incomplete
    if (targetStatus === 'active') {
      const hasBusinessName = Boolean(profile?.business_name || user?.user_metadata?.business_name)
      if (!hasBusinessName) {
        toast.error('Please complete your vendor profile (business name and store details) before publishing products to the marketplace.')
        navigate(ROUTES.VENDOR_ONBOARDING)
        return
      }
    }

    // Build raw payload
    const rawPayload = {
      ...form,
      status: targetStatus,
      selling_price: Number(form.selling_price) || 0,
      mrp: form.mrp ? Number(form.mrp) : (Number(form.selling_price) || 0),
      stock_quantity: form.inventory_mode === 'made_to_order' ? 99 : Number(form.stock_quantity || 0),
      low_stock_threshold: Number(form.low_stock_threshold || 5),
      capacity_per_period: form.capacity_per_period ? Number(form.capacity_per_period) : null,
      preparation_days: Number(form.preparation_days || 1),
      min_order_qty: Number(form.min_order_qty || 1),
      max_order_qty: Number(form.max_order_qty || 50),
      weight_grams: form.weight_grams ? Number(form.weight_grams) : null,
      length_cm: form.length_cm ? Number(form.length_cm) : null,
      width_cm: form.width_cm ? Number(form.width_cm) : null,
      height_cm: form.height_cm ? Number(form.height_cm) : null,
      flat_shipping_fee: Number(form.flat_shipping_fee || 0),
      return_window_days: Number(form.return_window_days || 7),
      gst_percent: Number(form.gst_percent || 0),
      variants: form.variants.map(v => ({
        ...v,
        selling_price: Number(v.selling_price) || Number(form.selling_price),
        mrp: Number(v.mrp) || Number(form.mrp || form.selling_price),
        stock_quantity: Number(v.stock_quantity) || 0,
      })),
      attributes: form.attributes.filter(a => a.key && a.value),
    }

    // Sanitize text inputs (prevent HTML or unsafe script injection)
    const payload = {
      ...rawPayload,
      name: sanitizePlain(rawPayload.name),
      brand: sanitizePlain(rawPayload.brand),
      category: sanitizePlain(rawPayload.category),
      subcategory: sanitizePlain(rawPayload.subcategory),
      short_description: sanitizePlain(rawPayload.short_description),
      description: sanitizePlain(rawPayload.description),
      sku: sanitizePlain(rawPayload.sku),
      hsn_code: sanitizePlain(rawPayload.hsn_code),
      warranty_info: sanitizePlain(rawPayload.warranty_info),
      tags: (rawPayload.tags || []).map(t => sanitizePlain(t)),
      attributes: (rawPayload.attributes || []).map(a => ({
        key: sanitizePlain(a.key),
        value: sanitizePlain(a.value),
      })),
      variants: (rawPayload.variants || []).map(v => ({
        ...v,
        name: sanitizePlain(v.name),
        sku: v.sku ? sanitizePlain(v.sku) : '',
      })),
    }

    // Client-side validation using Zod
    const validation = detailedProductSchema.safeParse(payload)
    if (!validation.success) {
      const flattened = validation.error.flatten().fieldErrors
      setFieldErrors(flattened)
      const firstIssue = validation.error.issues[0]
      toast.error(firstIssue ? `${firstIssue.path.join('.')}: ${firstIssue.message}` : 'Please review the highlighted errors')
      return
    }

    if (!payload.description || payload.description.trim().length < 5) {
      setFieldErrors(prev => ({ ...prev, description: ['Full product description is required'] }))
      toast.error('Full product description is required')
      return
    }

    if (!payload.subcategory) {
      setFieldErrors(prev => ({ ...prev, subcategory: ['Marketplace subcategory is required'] }))
      toast.error('Marketplace subcategory is required')
      return
    }

    // If publishing to active, check image prerequisite (at least one image required)
    if (targetStatus === 'active' && form.images.length === 0) {
      toast.error('At least one product image is required before publishing to store')
      return
    }

    try {
      await onSave(payload, targetStatus)
      // Clear draft on successful save
      localStorage.removeItem(DRAFT_STORAGE_KEY)
      setIsDirty(false)
    } catch (err) {
      toast.error(err.message || 'Failed to save product')
    }
  }

  const handleClearDraft = () => {
    if (confirm('Clear saved draft and start with a fresh form?')) {
      localStorage.removeItem(DRAFT_STORAGE_KEY)
      window.location.reload()
    }
  }

  return (
    <div className="space-y-6 max-w-[1280px]">
      
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DCCB]">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1F2A24]">
            {isEdit ? 'Edit Product Listing' : 'Add New Product'}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7A70] mt-0.5">
            {isEdit
              ? 'Update specifications, pricing, stock levels and media'
              : 'List a new artisanal or grocery creation on your Go Grab storefront'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {hasRestoredDraft && (
            <button
              type="button"
              onClick={handleClearDraft}
              className="text-xs text-[#8C3D2B] hover:underline font-semibold"
            >
              Discard Draft
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate(ROUTES.VENDOR_PRODUCTS)}
            className="text-xs font-semibold text-[#254336] hover:text-[#6B8F71] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Products</span>
          </button>
        </div>
      </div>

      {/* ── Two-Column Form Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ════ LEFT COLUMN (Col 7): Media, Listing Details, Variants, Attributes ════ */}
        <div className="lg:col-span-7 space-y-6">

          {/* ── 1. Basic Details ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24] flex items-center justify-between">
              <span>Listing Information</span>
              <span className="text-[11px] font-sans font-normal text-[#6B7A70]">* Required</span>
            </h2>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Handcrafted Brass Filter Coffee Dabara Set (250ml)"
                className={`w-full px-3.5 py-2.5 rounded-xl border ${
                  fieldErrors.name ? 'border-[#C53030] bg-[#FFF5F5]' : 'border-[#E2DCCB] bg-white'
                } text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]`}
              />
              {fieldErrors.name && (
                <p className="text-[11px] text-[#C53030] mt-1 font-semibold">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Brand / Maker</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => updateField('brand', e.target.value)}
                  placeholder="e.g. Mysore Artisans Co."
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>

              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={handleCategoryChange}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs font-semibold text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <p className="text-[11px] text-[#C53030] mt-1 font-semibold">{fieldErrors.category[0]}</p>
                )}
              </div>

              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Subcategory *</label>
                <select
                  value={form.subcategory}
                  onChange={handleSubcategoryChange}
                  className={`w-full px-3 py-2.5 rounded-xl border ${
                    fieldErrors.subcategory ? 'border-[#C53030] bg-[#FFF5F5]' : 'border-[#E2DCCB] bg-white'
                  } text-xs font-semibold text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]`}
                >
                  {subcategoryOptions.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
                {fieldErrors.subcategory && (
                  <p className="text-[11px] text-[#C53030] mt-1 font-semibold">{fieldErrors.subcategory[0]}</p>
                )}
              </div>
            </div>

            {usingFallbackCategories && (
              <div className="text-[11px] text-[#6B7A70] bg-[#E8E0CC]/50 border border-[#D1C7B7] px-3.5 py-2 rounded-xl flex items-center gap-2">
                <Info size={14} className="text-[#6B8F71] shrink-0" />
                <span>Categories are not set up yet in the database. Using default marketplace categories.</span>
              </div>
            )}

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Short Description (Summary)</label>
              <input
                type="text"
                maxLength={300}
                value={form.short_description}
                onChange={(e) => updateField('short_description', e.target.value)}
                placeholder="A one-sentence summary for search cards and quick views (max 300 characters)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
              />
              <span className="text-[10px] text-[#6B7A70] block text-right mt-0.5">
                {form.short_description.length}/300
              </span>
            </div>

            <div>
              <label className="font-bold text-[#1F2A24] block mb-1">Full Product Story & Description *</label>
              <textarea
                rows={5}
                required
                maxLength={5000}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Detail the artisanal process, materials, cultural heritage, dimensions, and usage instructions (min 10 characters)..."
                className={`w-full p-3.5 rounded-xl border ${
                  fieldErrors.description ? 'border-[#C53030] bg-[#FFF5F5]' : 'border-[#E2DCCB] bg-white'
                } text-xs text-[#1F2A24] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]`}
              />
              {fieldErrors.description && (
                <p className="text-[11px] text-[#C53030] mt-1 font-semibold">{fieldErrors.description[0]}</p>
              )}
              <span className="text-[10px] text-[#6B7A70] block text-right mt-0.5">
                {form.description.length}/5000
              </span>
            </div>

            {/* Tags Input */}
            <div>
              <label className="font-bold text-[#1F2A24] block mb-1 flex items-center gap-1.5">
                <Tag size={13} className="text-[#6B8F71]" />
                <span>Product Tags (Press Enter or comma to add)</span>
              </label>
              <div className="flex flex-wrap gap-1.5 p-2 rounded-xl border border-[#E2DCCB] bg-white focus-within:ring-2 focus-within:ring-[#6B8F71]">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8E0CC]/60 text-[#254336] text-[11px] font-bold"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-[#8C3D2B] cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={form.tagInput}
                  onChange={(e) => updateField('tagInput', e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder={form.tags.length === 0 ? "e.g. handmade, brass, organic, karnataka" : "Add tag..."}
                  className="flex-1 min-w-[120px] outline-none text-xs text-[#1F2A24] bg-transparent py-0.5"
                />
              </div>
            </div>
          </div>

          {/* ── 2. Product Imagery (Up to 8, Client WebP Compression, Reordering) ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-base font-bold text-[#1F2A24]">
                  Product Imagery (Up to 8)
                </h2>
                <p className="text-[11px] text-[#6B7A70] mt-0.5">
                  Auto-converted to high-res WebP. Drag & drop or pick files. The first photo is your primary storefront image.
                </p>
              </div>
              <span className="text-xs font-bold text-[#254336] bg-[#E8E0CC]/70 px-2.5 py-1 rounded-full">
                {form.images.length} / 8
              </span>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Upload Zone */}
            {form.images.length < 8 && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#D1C7B7] hover:border-[#254336] rounded-2xl p-6 text-center bg-white/70 hover:bg-white cursor-pointer transition-all space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F4F1E8] flex items-center justify-center text-[#254336] mx-auto">
                  {isUploadingImage ? <RefreshCw size={18} className="animate-spin" /> : <Upload size={18} />}
                </div>
                <div>
                  <p className="font-bold text-[#1F2A24]">
                    {isUploadingImage ? 'Processing & Compressing WebP...' : 'Click to Upload Images'}
                  </p>
                  <p className="text-[11px] text-[#6B7A70]">Supports JPG, PNG, WebP up to 5 MB per file</p>
                </div>
              </div>
            )}

            {/* Image Tiles Grid */}
            {form.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {form.images.map((img, index) => (
                  <div
                    key={index}
                    className={`relative rounded-xl overflow-hidden border-2 bg-white flex flex-col ${
                      img.is_primary ? 'border-[#254336] shadow-sm' : 'border-[#E2DCCB]'
                    }`}
                  >
                    <div className="aspect-square w-full relative">
                      <img
                        src={img.public_url}
                        alt={img.alt_text || 'Product image'}
                        className="w-full h-full object-cover"
                      />
                      {img.is_primary && (
                        <span className="absolute top-1.5 left-1.5 bg-[#254336] text-white text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md flex items-center gap-1">
                          <Star size={9} fill="currentColor" /> Primary
                        </span>
                      )}
                    </div>

                    {/* Image Controls Bar */}
                    <div className="p-1.5 bg-[#FAF8F2] border-t border-[#E2DCCB] flex items-center justify-between gap-1 text-[11px]">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveImage(index, 'up')}
                          title="Move left/up"
                          className="w-6 h-6 rounded flex items-center justify-center hover:bg-[#E8E0CC] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowLeft size={12} />
                        </button>
                        <button
                          type="button"
                          disabled={index === form.images.length - 1}
                          onClick={() => handleMoveImage(index, 'down')}
                          title="Move right/down"
                          className="w-6 h-6 rounded flex items-center justify-center hover:bg-[#E8E0CC] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowRight size={12} />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {!img.is_primary && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(index)}
                            title="Set as primary thumbnail"
                            className="text-[10px] text-[#254336] font-bold hover:underline cursor-pointer"
                          >
                            Set Primary
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteImage(index)}
                          title="Remove image"
                          className="w-6 h-6 rounded flex items-center justify-center text-[#8C3D2B] hover:bg-[#F78B83]/20 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── 3. Product Variants Builder (Options, Price, SKU, Stock) ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-base font-bold text-[#1F2A24]">
                  Product Variants (Optional)
                </h2>
                <p className="text-[11px] text-[#6B7A70] mt-0.5">
                  For items with sizes, colors, weights, or dimensions. Leave empty if single-item.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="py-1.5 px-3 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white transition-all font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus size={13} />
                <span>Add Variant</span>
              </button>
            </div>

            {form.variants.length > 0 ? (
              <div className="space-y-3">
                {form.variants.map((v, i) => (
                  <div key={i} className="p-3.5 bg-white border border-[#E2DCCB] rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1F2A24]">Variant #{i + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(i)}
                        className="text-[#8C3D2B] hover:underline flex items-center gap-1 text-[11px] cursor-pointer"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7A70] block">Option Name</label>
                        <input
                          type="text"
                          value={v.name}
                          onChange={(e) => handleUpdateVariant(i, 'name', e.target.value)}
                          placeholder="e.g. Small / Red / 500g"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2DCCB] text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7A70] block">Price (₹)</label>
                        <input
                          type="number"
                          value={v.selling_price}
                          onChange={(e) => handleUpdateVariant(i, 'selling_price', e.target.value)}
                          placeholder="Selling Price"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2DCCB] text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7A70] block">Stock</label>
                        <input
                          type="number"
                          value={v.stock_quantity}
                          onChange={(e) => handleUpdateVariant(i, 'stock_quantity', e.target.value)}
                          placeholder="Quantity"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2DCCB] text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-[#6B7A70] block">SKU</label>
                        <input
                          type="text"
                          value={v.sku}
                          onChange={(e) => handleUpdateVariant(i, 'sku', e.target.value)}
                          placeholder="SKU"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2DCCB] text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[#6B7A70] italic">
                No variants configured. Pricing and stock will be managed at the base product level.
              </p>
            )}
          </div>

          {/* ── 4. Specifications & Attributes (Key-Value pairs) ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-base font-bold text-[#1F2A24]">
                  Technical Specifications
                </h2>
                <p className="text-[11px] text-[#6B7A70] mt-0.5">
                  Provide granular details such as Material, Craft technique, Care instructions, Shelf life.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddAttribute}
                className="py-1.5 px-3 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#254336] hover:text-white transition-all font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus size={13} />
                <span>Add Specification</span>
              </button>
            </div>

            {/* Quick suggested specification chips */}
            <div>
              <p className="text-[11px] font-bold text-[#6B7A70] mb-1.5 flex items-center gap-1">
                <Sparkles size={12} className="text-[#6B8F71]" />
                <span>Quick Add Common Specifications:</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SPECIFICATION_SUGGESTIONS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => handleAddSuggestedSpec(s.key, s.defaultValue)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-[#E2DCCB] bg-white text-[#254336] hover:bg-[#E8E0CC]/50 hover:border-[#6B8F71] transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus size={11} />
                    <span>{s.key}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {form.attributes.map((attr, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={attr.key}
                    onChange={(e) => handleUpdateAttribute(i, 'key', e.target.value)}
                    placeholder="Key (e.g. Material)"
                    className="w-1/3 px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-semibold text-[#1F2A24]"
                  />
                  <input
                    type="text"
                    value={attr.value}
                    onChange={(e) => handleUpdateAttribute(i, 'value', e.target.value)}
                    placeholder="Value (e.g. 100% Solid Brass)"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs text-[#1F2A24]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveAttribute(i)}
                    className="p-2 text-[#8C3D2B] hover:bg-[#F78B83]/20 rounded-lg cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ════ RIGHT COLUMN (Col 5): Pricing, Inventory, Shipping, Returns, Visibility ════ */}
        <div className="lg:col-span-5 space-y-6">

          {/* ── 5. Pricing & Taxes ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Pricing & Taxes
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Selling Price (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={form.selling_price}
                  onChange={(e) => updateField('selling_price', e.target.value)}
                  placeholder="e.g. 450"
                  className={`w-full px-3.5 py-2.5 rounded-xl border ${
                    fieldErrors.selling_price ? 'border-[#C53030] bg-[#FFF5F5]' : 'border-[#E2DCCB] bg-white'
                  } text-xs font-serif font-bold text-[#254336] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]`}
                />
                {fieldErrors.selling_price && (
                  <p className="text-[11px] text-[#C53030] mt-1 font-semibold">{fieldErrors.selling_price[0]}</p>
                )}
              </div>

              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">MRP / Original (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={form.mrp}
                  onChange={(e) => updateField('mrp', e.target.value)}
                  placeholder="e.g. 599"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2DCCB] bg-white text-xs font-serif text-[#6B7A70] focus:outline-none focus:ring-2 focus:ring-[#6B8F71]"
                />
              </div>
            </div>

            {/* Live Discount Indicator */}
            {discountPercent > 0 && (
              <div className="p-2.5 rounded-xl bg-[#EBF3ED] border border-[#BBD8C3] flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#2E6F40]">Customer Discount:</span>
                <span className="font-bold text-[#2E6F40] bg-white px-2 py-0.5 rounded-md border border-[#BBD8C3]">
                  {discountPercent}% OFF (₹{(mrpNum - sellingPriceNum).toFixed(0)} savings)
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">GST Rate (%)</label>
                <select
                  value={form.gst_percent}
                  onChange={(e) => updateField('gst_percent', Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-semibold"
                >
                  <option value={0}>0% (Exempt)</option>
                  <option value={5}>5%</option>
                  <option value={12}>12%</option>
                  <option value={18}>18%</option>
                  <option value={28}>28%</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">HSN Code</label>
                <input
                  type="text"
                  value={form.hsn_code}
                  onChange={(e) => updateField('hsn_code', e.target.value)}
                  placeholder="e.g. 7418"
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* ── 6. Inventory & Stock Mode ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Inventory & Fulfillment Mode
            </h2>

            <div className="space-y-2">
              {[
                { id: 'ready_stock', label: 'Ready Stock', desc: 'Physically in stock and available for immediate dispatch' },
                { id: 'limited_capacity', label: 'Limited Capacity', desc: 'Batch production with daily or weekly limits' },
                { id: 'made_to_order', label: 'Made to Order', desc: 'Crafted on demand upon customer order confirmation' },
              ].map((mode) => (
                <label
                  key={mode.id}
                  className={`p-3 rounded-2xl border-2 flex items-start gap-2.5 cursor-pointer transition-all ${
                    form.inventory_mode === mode.id
                      ? 'border-[#254336] bg-[#E8E0CC]/40'
                      : 'border-[#E2DCCB] bg-white hover:border-[#6B8F71]'
                  }`}
                >
                  <input
                    type="radio"
                    name="inventory_mode"
                    value={mode.id}
                    checked={form.inventory_mode === mode.id}
                    onChange={(e) => updateField('inventory_mode', e.target.value)}
                    className="accent-[#254336] mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-[#1F2A24]">{mode.label}</p>
                    <p className="text-[11px] text-[#6B7A70]">{mode.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* Inventory Mode Conditionals */}
            {form.inventory_mode === 'ready_stock' && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Available Units *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock_quantity}
                    onChange={(e) => updateField('stock_quantity', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold text-[#1F2A24]"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Low-Stock Alert</label>
                  <input
                    type="number"
                    min="1"
                    value={form.low_stock_threshold}
                    onChange={(e) => updateField('low_stock_threshold', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold text-[#1F2A24]"
                  />
                </div>
              </div>
            )}

            {form.inventory_mode === 'limited_capacity' && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Max Units Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={form.capacity_per_period}
                    onChange={(e) => updateField('capacity_per_period', e.target.value)}
                    placeholder="e.g. 15"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Period</label>
                  <select
                    value={form.capacity_period}
                    onChange={(e) => updateField('capacity_period', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-semibold"
                  >
                    <option value="per day">per day</option>
                    <option value="per week">per week</option>
                    <option value="per batch">per batch</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">SKU Code</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => updateField('sku', e.target.value)}
                  placeholder="e.g. BRS-MYS-01"
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-mono"
                />
              </div>
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Prep / Dispatch Days</label>
                <input
                  type="number"
                  min="0"
                  value={form.preparation_days}
                  onChange={(e) => updateField('preparation_days', Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Min Order Qty</label>
                <input
                  type="number"
                  min="1"
                  value={form.min_order_qty}
                  onChange={(e) => updateField('min_order_qty', Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Max Order Qty</label>
                <input
                  type="number"
                  min="1"
                  value={form.max_order_qty}
                  onChange={(e) => updateField('max_order_qty', Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* ── 7. Shipping & Fulfillment ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Shipping & Package Details
            </h2>

            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.offers_pickup}
                  onChange={(e) => updateField('offers_pickup', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#254336]"
                />
                <span className="font-bold text-[#1F2A24]">Allow Same-Day In-Store Pickup</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.offers_delivery}
                  onChange={(e) => updateField('offers_delivery', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#254336]"
                />
                <span className="font-bold text-[#1F2A24]">Offer Home Delivery (Courier)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.cod_available}
                  onChange={(e) => updateField('cod_available', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#254336]"
                />
                <span className="font-bold text-[#1F2A24]">Cash on Delivery (COD) Available</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Shipping Fee Type</label>
                <select
                  value={form.shipping_fee_type}
                  onChange={(e) => updateField('shipping_fee_type', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-semibold"
                >
                  <option value="free">Free Shipping</option>
                  <option value="flat">Flat Delivery Fee</option>
                  <option value="calculated">Calculated by Pincode</option>
                </select>
              </div>
              {form.shipping_fee_type === 'flat' && (
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Flat Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.flat_shipping_fee}
                    onChange={(e) => updateField('flat_shipping_fee', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              <div>
                <label className="text-[10px] font-bold text-[#6B7A70] block">Weight (g)</label>
                <input
                  type="number"
                  value={form.weight_grams}
                  onChange={(e) => updateField('weight_grams', e.target.value)}
                  placeholder="grams"
                  className="w-full px-2 py-1.5 rounded-lg border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#6B7A70] block">L (cm)</label>
                <input
                  type="number"
                  value={form.length_cm}
                  onChange={(e) => updateField('length_cm', e.target.value)}
                  placeholder="L"
                  className="w-full px-2 py-1.5 rounded-lg border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#6B7A70] block">W (cm)</label>
                <input
                  type="number"
                  value={form.width_cm}
                  onChange={(e) => updateField('width_cm', e.target.value)}
                  placeholder="W"
                  className="w-full px-2 py-1.5 rounded-lg border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#6B7A70] block">H (cm)</label>
                <input
                  type="number"
                  value={form.height_cm}
                  onChange={(e) => updateField('height_cm', e.target.value)}
                  placeholder="H"
                  className="w-full px-2 py-1.5 rounded-lg border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* ── 8. Returns & Warranty ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 text-xs">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Returns & Guarantee
            </h2>

            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_returnable}
                  onChange={(e) => updateField('is_returnable', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#254336]"
                />
                <span className="font-bold text-[#1F2A24]">Product is returnable upon delivery</span>
              </label>

              {form.is_returnable && (
                <div>
                  <label className="font-bold text-[#1F2A24] block mb-1">Return Window (Days)</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={form.return_window_days}
                    onChange={(e) => updateField('return_window_days', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs font-bold"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-[#1F2A24] block mb-1">Warranty Information</label>
                <input
                  type="text"
                  value={form.warranty_info}
                  onChange={(e) => updateField('warranty_info', e.target.value)}
                  placeholder="e.g. 1 Year Artisan Replacement Guarantee against manufacturing defects"
                  className="w-full px-3 py-2 rounded-xl border border-[#E2DCCB] bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* ── 9. Visibility & Save Controls ── */}
          <div className="bg-[#FAF8F2] border border-[#E2DCCB] rounded-3xl p-6 shadow-soft space-y-4 sticky top-6">
            <h2 className="font-serif text-base font-bold text-[#1F2A24]">
              Publishing & Visibility
            </h2>

            <div className="space-y-2.5">
              {/* Primary Action: Publish */}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmitWithStatus('active')}
                className="w-full py-3.5 px-6 rounded-xl bg-[#254336] hover:bg-[#1D362B] text-white font-bold text-xs sm:text-sm shadow-soft hover:shadow-lift transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-stone-300"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>{isEdit ? 'Save & Publish Changes' : 'Publish Product to Store'}</span>
                  </>
                )}
              </button>

              {/* Secondary Action: Save as Draft */}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmitWithStatus('draft')}
                className="w-full py-2.5 px-4 rounded-xl border border-[#254336] text-[#254336] hover:bg-[#E8E0CC]/50 font-bold text-xs transition-colors cursor-pointer"
              >
                Save as Private Draft
              </button>

              {/* Pause Option (if already published/edit) */}
              {isEdit && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmitWithStatus('paused')}
                  className="w-full py-2 px-4 rounded-xl border border-[#D9A467] text-[#8C6D2B] hover:bg-[#FAF0E6] font-bold text-xs transition-colors cursor-pointer"
                >
                  Pause Listing (Hide from Buyers)
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#6B7A70] flex items-center gap-1.5 pt-1">
              <Info size={13} className="shrink-0 text-[#6B8F71]" />
              <span>Products comply with Go Grab marketplace quality guidelines.</span>
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}
