import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/store'
import { cn } from '@/lib/utils'
import type { AspectRatioPreset } from '@/types'
import { ASPECT_RATIOS } from '@/types'

const presetOptions: { value: Exclude<AspectRatioPreset, 'custom'>; label: string }[] = [
  { value: '1:1', label: '1:1' },
  { value: '4:5', label: '4:5' },
  { value: '1.91:1', label: '1.91:1' },
  { value: '9:16', label: '9:16' },
]

function RatioIcon({ ratio, className }: { ratio: number; className?: string }) {
  const maxSize = 16
  let w: number
  let h: number
  if (ratio >= 1) {
    w = maxSize
    h = Math.round(maxSize / ratio)
  } else {
    h = maxSize
    w = Math.round(maxSize * ratio)
  }
  return (
    <div
      className={cn('rounded-xs border border-current', className)}
      style={{ width: `${w}px`, height: `${h}px` }}
    />
  )
}

export function AspectRatioSelector() {
  const selectedPhotoId = useAppStore((s) => s.selectedPhotoId)
  const aspectRatios = useAppStore((s) => s.aspectRatios)
  const customAspectRatios = useAppStore((s) => s.customAspectRatios)
  const setAspectRatio = useAppStore((s) => s.setAspectRatio)
  const setCustomAspectRatio = useAppStore((s) => s.setCustomAspectRatio)

  const aspectRatio = selectedPhotoId ? (aspectRatios[selectedPhotoId] ?? '1:1') : '1:1'
  const customAspectRatio = selectedPhotoId ? (customAspectRatios[selectedPhotoId] ?? 1) : 1

  const [showCustomInput, setShowCustomInput] = useState(false)
  const [customW, setCustomW] = useState('1')
  const [customH, setCustomH] = useState('1')

  const handleApplyCustom = () => {
    const w = parseFloat(customW)
    const h = parseFloat(customH)
    if (w > 0 && h > 0 && selectedPhotoId) {
      setCustomAspectRatio(selectedPhotoId, w / h)
      setShowCustomInput(false)
    }
  }

  const disabled = !selectedPhotoId

  // Build toggle value — only include aspectRatio if it's a preset
  const toggleValue = aspectRatio === 'custom' ? [] : [aspectRatio]

  return (
    <div className="flex items-center gap-1">
      <ToggleGroup
        variant="outline"
        value={toggleValue}
        onValueChange={(newValue) => {
          if (!selectedPhotoId) return
          const added = newValue.find((v) => v !== aspectRatio)
          if (added) {
            setAspectRatio(selectedPhotoId, added as AspectRatioPreset)
            setShowCustomInput(false)
          }
        }}
        className="gap-1"
      >
        {presetOptions.map((opt) => (
          <ToggleGroupItem
            key={opt.value}
            value={opt.value}
            aria-label={`Aspect ratio ${opt.label}`}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs h-8"
            disabled={disabled}
          >
            <RatioIcon ratio={ASPECT_RATIOS[opt.value]} />
            <span>{opt.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {/* Custom ratio button / input */}
      {showCustomInput ? (
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={customW}
            onChange={(e) => setCustomW(e.target.value)}
            className="h-8 w-12 rounded-md border bg-background px-1.5 text-center text-xs"
            onKeyDown={(e) => e.key === 'Enter' && handleApplyCustom()}
          />
          <span className="text-xs text-muted-foreground">:</span>
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={customH}
            onChange={(e) => setCustomH(e.target.value)}
            className="h-8 w-12 rounded-md border bg-background px-1.5 text-center text-xs"
            onKeyDown={(e) => e.key === 'Enter' && handleApplyCustom()}
          />
          <Button variant="outline" size="xs" onClick={handleApplyCustom}>
            Apply
          </Button>
        </div>
      ) : (
        <Button
          variant={aspectRatio === 'custom' ? 'secondary' : 'outline'}
          size="sm"
          className="text-xs h-8"
          disabled={disabled}
          onClick={() => setShowCustomInput(true)}
        >
          {aspectRatio === 'custom'
            ? `Custom (${customAspectRatio.toFixed(2)})`
            : 'Custom'}
        </Button>
      )}
    </div>
  )
}
