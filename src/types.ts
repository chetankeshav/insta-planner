import type { PercentCrop } from 'react-image-crop'

export interface PhotoFile {
  id: string
  file: File
  name: string
  objectUrl: string
  width: number
  height: number
}

export interface CropData {
  photoId: string
  crop: PercentCrop
}

export type AspectRatioPreset = '1:1' | '4:5' | '1.91:1' | '9:16' | 'custom'

export const ASPECT_RATIOS: Record<Exclude<AspectRatioPreset, 'custom'>, number> = {
  '1:1': 1,
  '4:5': 4 / 5,
  '1.91:1': 1.91,
  '9:16': 9 / 16,
}

export interface PhotoTag {
  color: string
  label: string
}

export const TAG_PRESETS: PhotoTag[] = [
  { color: '#ef4444', label: 'Red' },
  { color: '#f97316', label: 'Orange' },
  { color: '#eab308', label: 'Yellow' },
  { color: '#22c55e', label: 'Green' },
  { color: '#14b8a6', label: 'Teal' },
  { color: '#3b82f6', label: 'Blue' },
  { color: '#6366f1', label: 'Indigo' },
  { color: '#a855f7', label: 'Purple' },
  { color: '#ec4899', label: 'Pink' },
  { color: '#78716c', label: 'Stone' },
]
