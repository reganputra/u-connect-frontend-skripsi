const CONVERTIBLE_TYPES = new Set(['image/jpeg', 'image/png'])

function toWebpFilename(name = 'image') {
  const base = name.replace(/\.[^.]+$/, '') || 'image'
  return `${base}.webp`
}

async function loadImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    return await createImageBitmap(file)
  }
  return await new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

export async function convertImageToWebp(file, { quality = 0.82, maxDimension = 1920 } = {}) {
  if (typeof File === 'undefined' || !(file instanceof File) || !CONVERTIBLE_TYPES.has(file.type)) {
    return file
  }
  if (typeof document === 'undefined') {
    return file
  }

  let source = null
  try {
    source = await loadImageSource(file)
    const origWidth = source.width || source.naturalWidth
    const origHeight = source.height || source.naturalHeight
    if (!origWidth || !origHeight) return file

    let width = origWidth
    let height = origHeight
    if (maxDimension && Math.max(width, height) > maxDimension) {
      const scale = maxDimension / Math.max(width, height)
      width = Math.round(width * scale)
      height = Math.round(height * scale)
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(source, 0, 0, width, height)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
    // Keep original if browser lacks WebP encoding or result is larger without resizing
    if (!blob || blob.type !== 'image/webp' || (blob.size >= file.size && width === origWidth)) {
      return file
    }

    return new File([blob], toWebpFilename(file.name), {
      type: 'image/webp',
      lastModified: file.lastModified,
    })
  } catch {
    return file
  } finally {
    if (source && typeof source.close === 'function') {
      source.close()
    }
  }
}

export async function optimizeFormDataImages(formData) {
  if (!(formData instanceof FormData) || typeof File === 'undefined') return formData

  const entries = Array.from(formData.entries())
  const hasConvertible = entries.some(
    ([, value]) => value instanceof File && CONVERTIBLE_TYPES.has(value.type),
  )
  if (!hasConvertible) return formData

  const next = new FormData()
  for (const [key, value] of entries) {
    if (value instanceof File && CONVERTIBLE_TYPES.has(value.type)) {
      const converted = await convertImageToWebp(value)
      next.append(key, converted, converted.name)
    } else {
      next.append(key, value)
    }
  }
  return next
}
