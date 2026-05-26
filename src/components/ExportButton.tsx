import { useCallback } from 'react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/store'
import type { PercentCrop } from 'react-image-crop'
import type { PhotoFile } from '@/types'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function cropToCanvas(
  img: HTMLImageElement,
  crop: PercentCrop,
): HTMLCanvasElement {
  const naturalWidth = img.naturalWidth
  const naturalHeight = img.naturalHeight
  const px = (crop.x / 100) * naturalWidth
  const py = (crop.y / 100) * naturalHeight
  const pw = (crop.width / 100) * naturalWidth
  const ph = (crop.height / 100) * naturalHeight

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(pw)
  canvas.height = Math.round(ph)
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(
    img,
    px,
    py,
    pw,
    ph,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas toBlob failed'))),
      'image/jpeg',
      0.92,
    )
  })
}

export function ExportButton() {
  const photos = useAppStore((s) => s.photos)
  const exportProgress = useAppStore((s) => s.exportProgress)

  const confirmedPhotos = useAppStore((s) => s.confirmedPhotos)
  const confirmedCount = photos.filter((p) => confirmedPhotos[p.id]).length
  const disabled = confirmedCount === 0

  const handleExport = useCallback(async () => {
    const store = useAppStore.getState()
    const photosToExport: { photo: PhotoFile; crop: PercentCrop }[] = []
    for (const photo of store.photos) {
      if (!store.confirmedPhotos[photo.id]) continue
      const crop = store.crops[photo.id]
      if (crop) photosToExport.push({ photo, crop })
    }
    if (photosToExport.length === 0) return

    const total = photosToExport.length
    store.setExportProgress({ current: 0, total })

    const zip = new JSZip()

    for (let i = 0; i < photosToExport.length; i++) {
      const { photo, crop } = photosToExport[i]
      const img = await loadImage(photo.objectUrl)
      const canvas = cropToCanvas(img, crop)
      const blob = await canvasToBlob(canvas)

      const baseName = photo.name.replace(/\.[^.]+$/, '')
      zip.file(`${baseName}_cropped.jpg`, blob)

      useAppStore.getState().setExportProgress({ current: i + 1, total })
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    saveAs(zipBlob, 'cropped_photos.zip')
    useAppStore.getState().setExportProgress(null)
  }, [])

  return (
    <Button
      onClick={handleExport}
      disabled={disabled || exportProgress !== null}
      size="sm"
      className="gap-1.5"
    >
      <Download className="h-4 w-4" />
      {exportProgress
        ? `Exporting ${exportProgress.current}/${exportProgress.total}...`
        : 'Export All'}
    </Button>
  )
}
