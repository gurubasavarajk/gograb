/**
 * Browser-side Image Processing & WebP Compression for Go Grab
 * Enforces:
 * - 5 MB file size limit
 * - Allowed types: image/jpeg, image/png, image/webp
 * - Converts any upload to optimized WebP format
 * - Generates high-res main image (< 1600px) and fast thumbnail (< 400px)
 */

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Validates a candidate image file
 * @param {File} file
 * @returns {string|null} error message or null if valid
 */
export function validateProductImageFile(file) {
  if (!file) return 'No file provided'
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return 'Invalid file type. Only JPEG, PNG, and WebP images are allowed.'
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
    return `File size (${sizeMb} MB) exceeds the maximum allowed limit of 5 MB.`
  }
  return null
}

/**
 * Compresses an image File or Blob to WebP format using HTML Canvas
 * @param {File|Blob} file
 * @param {Object} options
 * @param {number} options.maxWidth
 * @param {number} options.maxHeight
 * @param {number} options.quality (0.0 to 1.0)
 * @returns {Promise<{ blob: Blob, file: File, dataUrl: string, width: number, height: number }>}
 */
export async function compressImageToWebP(
  file,
  { maxWidth = 1600, maxHeight = 1600, quality = 0.85, fileName = 'image.webp' } = {}
) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)

      let { width, height } = img

      // Maintain aspect ratio while bounding within maxWidth & maxHeight
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        } else {
          width = Math.round((width * maxHeight) / height)
          maxHeight = height
          height = Math.round((height * maxWidth) / width)
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Canvas 2D context is not available'))
        return
      }

      // Smooth image rendering
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Failed to encode image to WebP'))
            return
          }

          const webpFile = new File([blob], fileName.replace(/\.[^/.]+$/, '.webp'), {
            type: 'image/webp',
            lastModified: Date.now(),
          })

          const dataUrl = canvas.toDataURL('image/webp', quality)

          resolve({
            blob,
            file: webpFile,
            dataUrl,
            width,
            height,
          })
        },
        'image/webp',
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not load image file'))
    }

    img.src = objectUrl
  })
}

/**
 * Generates an optimized thumbnail (< 400px)
 */
export async function generateThumbnailWebP(file, fileName = 'thumb.webp') {
  return compressImageToWebP(file, {
    maxWidth: 400,
    maxHeight: 400,
    quality: 0.8,
    fileName,
  })
}
