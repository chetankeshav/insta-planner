import { useCallback, useRef, useState } from 'react'
import ReactCrop from 'react-image-crop'
import type { PercentCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { Eye, Check, Tag, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/store'
import { ASPECT_RATIOS, TAG_PRESETS } from '@/types'

function makeDefaultCrop(aspect: number, imgWidth: number, imgHeight: number): PercentCrop {
  // In percent space, the effective aspect ratio accounts for the image's own ratio.
  // cropPixelW / cropPixelH = aspect
  // (pctW/100 * imgW) / (pctH/100 * imgH) = aspect
  // pctW / pctH = aspect * (imgH / imgW)
  const effectiveAspect = aspect * (imgHeight / imgWidth)

  let widthPct = 100
  let heightPct = widthPct / effectiveAspect
  if (heightPct > 100) {
    heightPct = 100
    widthPct = heightPct * effectiveAspect
  }
  return {
    unit: '%',
    x: (100 - widthPct) / 2,
    y: (100 - heightPct) / 2,
    width: widthPct,
    height: heightPct,
  }
}

export function CropEditor() {
  const photos = useAppStore((s) => s.photos)
  const selectedPhotoId = useAppStore((s) => s.selectedPhotoId)
  const selectedPhoto = photos.find((p) => p.id === selectedPhotoId)
  const crops = useAppStore((s) => s.crops)
  const aspectRatios = useAppStore((s) => s.aspectRatios)
  const customAspectRatios = useAppStore((s) => s.customAspectRatios)
  const confirmedPhotos = useAppStore((s) => s.confirmedPhotos)
  const setCrop = useAppStore((s) => s.setCrop)
  const confirmPhoto = useAppStore((s) => s.confirmPhoto)
  const photoTags = useAppStore((s) => s.photoTags)
  const setPhotoTag = useAppStore((s) => s.setPhotoTag)
  const removePhotoTag = useAppStore((s) => s.removePhotoTag)
  const imgRef = useRef<HTMLImageElement>(null)

  const photoAspectRatio = selectedPhoto ? (aspectRatios[selectedPhoto.id] ?? '1:1') : '1:1'
  const photoCustomRatio = selectedPhoto ? (customAspectRatios[selectedPhoto.id] ?? 1) : 1
  const aspect = photoAspectRatio === 'custom' ? photoCustomRatio : ASPECT_RATIOS[photoAspectRatio]
  const isConfirmed = selectedPhoto ? (confirmedPhotos[selectedPhoto.id] ?? false) : false

  const crop: PercentCrop =
    selectedPhoto && crops[selectedPhoto.id]
      ? crops[selectedPhoto.id]
      : makeDefaultCrop(aspect, selectedPhoto?.width ?? 1, selectedPhoto?.height ?? 1)

  const handleCropChange = useCallback(
    (_pixelCrop: unknown, percentCrop: PercentCrop) => {
      if (selectedPhoto) {
        setCrop(selectedPhoto.id, percentCrop)
      }
    },
    [selectedPhoto, setCrop],
  )

  const [previewing, setPreviewing] = useState(false)
  const [showTagPicker, setShowTagPicker] = useState(false)
  const currentTag = selectedPhoto ? photoTags[selectedPhoto.id] : undefined

  if (!selectedPhoto) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <p>Select a photo to start cropping</p>
      </div>
    )
  }

  return (
    <div className="relative h-full overflow-hidden">
      {/* Preview & Confirm buttons */}
      <div className="absolute top-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        <Button
          variant="secondary"
          size="sm"
          className="gap-1.5 shadow-md"
          onMouseDown={() => setPreviewing(true)}
          onMouseUp={() => setPreviewing(false)}
          onMouseLeave={() => setPreviewing(false)}
        >
          <Eye className="h-4 w-4" />
          Preview
        </Button>
        <Button
          variant={isConfirmed ? 'default' : 'outline'}
          size="sm"
          className="gap-1.5 shadow-md"
          onClick={() => {
            if (selectedPhoto) {
              // Ensure crop is saved before confirming
              if (!crops[selectedPhoto.id]) {
                setCrop(selectedPhoto.id, makeDefaultCrop(aspect, selectedPhoto.width, selectedPhoto.height))
              }
              confirmPhoto(selectedPhoto.id)
            }
          }}
          disabled={isConfirmed}
        >
          <Check className="h-4 w-4" />
          {isConfirmed ? 'Confirmed' : 'Confirm'}
        </Button>
        <div className="relative">
          <Button
            variant={currentTag ? 'secondary' : 'outline'}
            size="sm"
            className="gap-1.5 shadow-md"
            onClick={() => setShowTagPicker((v) => !v)}
          >
            {currentTag ? (
              <span
                className="h-3 w-3 rounded-full border border-white/30"
                style={{ backgroundColor: currentTag.color }}
              />
            ) : (
              <Tag className="h-4 w-4" />
            )}
            {currentTag ? currentTag.label : 'Tag'}
          </Button>
          {showTagPicker && (
            <div className="absolute top-full left-0 mt-1 rounded-lg border bg-popover p-3 shadow-lg">
              <div className="grid grid-cols-5 gap-2" style={{ width: 'max-content' }}>
                {TAG_PRESETS.map((tag) => (
                  <button
                    key={tag.color}
                    type="button"
                    title={tag.label}
                    className="flex h-6 w-6 items-center justify-center rounded-full transition-opacity hover:opacity-80"
                    style={{ backgroundColor: tag.color }}
                    onClick={() => {
                      if (selectedPhoto) {
                        setPhotoTag(selectedPhoto.id, tag)
                        setShowTagPicker(false)
                      }
                    }}
                  >
                    {currentTag?.color === tag.color && (
                      <Check className="h-3 w-3 text-white" />
                    )}
                  </button>
                ))}
              </div>
              {currentTag && (
                <button
                  type="button"
                  className="mt-2 flex w-full items-center justify-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
                  onClick={() => {
                    if (selectedPhoto) {
                      removePhotoTag(selectedPhoto.id)
                      setShowTagPicker(false)
                    }
                  }}
                >
                  <X className="h-3 w-3" />
                  Remove
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex h-full items-center justify-center p-[10%]">
        <ReactCrop
          crop={previewing ? undefined : crop}
          onChange={handleCropChange}
          aspect={aspect}
          ruleOfThirds={!previewing}
          disabled={previewing}
          className={previewing ? 'preview-mode' : ''}
        >
          <img
            ref={imgRef}
            src={selectedPhoto.objectUrl}
            alt={selectedPhoto.name}
            className="max-h-[70vh] max-w-full object-contain"
            crossOrigin="anonymous"
            style={
              previewing
                ? {
                    clipPath: `inset(${crop.y}% ${100 - crop.x - crop.width}% ${100 - crop.y - crop.height}% ${crop.x}%)`,
                  }
                : undefined
            }
          />
        </ReactCrop>
      </div>
    </div>
  )
}
