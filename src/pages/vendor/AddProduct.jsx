import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'
import { createOrUpdateProduct } from '@/api/productsApi'
import ProductEditorForm from '@/components/vendor/ProductEditorForm'
import toast from 'react-hot-toast'

export default function AddProduct() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSaveProduct = async (productData, targetStatus) => {
    setIsSubmitting(true)
    const toastId = toast.loading(
      targetStatus === 'active' ? 'Publishing product to store...' : 'Saving product draft...',
      { id: 'save-product' }
    )

    try {
      const res = await createOrUpdateProduct(productData)

      if (res.error) {
        toast.error(res.error, { id: 'save-product' })
        throw new Error(res.error)
      }

      toast.success(
        targetStatus === 'active'
          ? `"${productData.name}" is now live on your Go Grab storefront!`
          : `"${productData.name}" saved as draft!`,
        { id: 'save-product' }
      )

      navigate(ROUTES.VENDOR_PRODUCTS)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ProductEditorForm
      isEdit={false}
      onSave={handleSaveProduct}
      isSubmitting={isSubmitting}
    />
  )
}
