import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { getProductDetails, createOrUpdateProduct } from '@/api/productsApi'
import ProductEditorForm from '@/components/vendor/ProductEditorForm'
import { Skeleton } from '@/components/common/Skeleton'
import toast from 'react-hot-toast'

export default function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [productData, setProductData] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadProduct() {
      setLoading(true)
      try {
        const { product, error } = await getProductDetails(id)
        if (error || !product) {
          toast.error('Could not load product details')
          navigate(ROUTES.VENDOR_PRODUCTS)
          return
        }
        setProductData(product)
      } catch {
        toast.error('Error fetching product')
        navigate(ROUTES.VENDOR_PRODUCTS)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      loadProduct()
    }
  }, [id, navigate])

  const handleUpdateProduct = async (formData, targetStatus) => {
    setIsSubmitting(true)
    const toastId = toast.loading('Updating product details...', { id: 'update-product' })

    try {
      const payload = {
        ...formData,
        id, // maintain current product ID
      }

      const res = await createOrUpdateProduct(payload)

      if (res.error) {
        toast.error(res.error, { id: 'update-product' })
        throw new Error(res.error)
      }

      toast.success(`"${formData.name}" updated successfully!`, { id: 'update-product' })
      navigate(ROUTES.VENDOR_PRODUCTS)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1280px]">
        <div className="h-10 w-64 bg-[#E8E0CC]/50 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-64 bg-[#E8E0CC]/30 rounded-3xl animate-pulse" />
            <div className="h-80 bg-[#E8E0CC]/30 rounded-3xl animate-pulse" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="h-48 bg-[#E8E0CC]/30 rounded-3xl animate-pulse" />
            <div className="h-64 bg-[#E8E0CC]/30 rounded-3xl animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <ProductEditorForm
      initialData={productData}
      isEdit={true}
      onSave={handleUpdateProduct}
      isSubmitting={isSubmitting}
    />
  )
}
