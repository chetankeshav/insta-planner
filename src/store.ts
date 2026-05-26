import { create } from 'zustand'
import type { PercentCrop } from 'react-image-crop'
import type { AspectRatioPreset, PhotoFile, PhotoTag } from './types'

interface PhotoCropperState {
  photos: PhotoFile[]
  selectedPhotoId: string | null
  aspectRatios: Record<string, AspectRatioPreset>
  customAspectRatios: Record<string, number>
  crops: Record<string, PercentCrop>
  confirmedPhotos: Record<string, boolean>
  photoTags: Record<string, PhotoTag>
  exportProgress: { current: number; total: number } | null

  loadPhotos: (files: File[]) => Promise<void>
  selectPhoto: (id: string) => void
  setAspectRatio: (photoId: string, ratio: AspectRatioPreset) => void
  setCustomAspectRatio: (photoId: string, ratio: number) => void
  setCrop: (photoId: string, crop: PercentCrop) => void
  confirmPhoto: (photoId: string) => void
  unconfirmPhoto: (photoId: string) => void
  setPhotoTag: (photoId: string, tag: PhotoTag) => void
  removePhotoTag: (photoId: string) => void
  setExportProgress: (progress: { current: number; total: number } | null) => void
  reset: () => void
}

function loadImage(file: File): Promise<PhotoFile> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        id: crypto.randomUUID(),
        file,
        name: file.name,
        objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
      })
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error(`Failed to load image: ${file.name}`))
    }
    img.src = objectUrl
  })
}

export const useAppStore = create<PhotoCropperState>()((set, get) => ({
  photos: [],
  selectedPhotoId: null,
  aspectRatios: {},
  customAspectRatios: {},
  crops: {},
  confirmedPhotos: {},
  photoTags: {},
  exportProgress: null,

  async loadPhotos(files: File[]) {
    const photos = await Promise.all(files.map(loadImage))
    set({
      photos,
      selectedPhotoId: photos.length > 0 ? photos[0].id : null,
      aspectRatios: {},
      customAspectRatios: {},
      crops: {},
      confirmedPhotos: {},
      photoTags: {},
    })
  },

  selectPhoto(id: string) {
    set({ selectedPhotoId: id })
  },

  setAspectRatio(photoId: string, ratio: AspectRatioPreset) {
    set((state) => ({
      aspectRatios: { ...state.aspectRatios, [photoId]: ratio },
      // Changing ratio invalidates the crop and confirmation
      crops: { ...state.crops, [photoId]: undefined as unknown as PercentCrop },
      confirmedPhotos: { ...state.confirmedPhotos, [photoId]: false },
    }))
  },

  setCustomAspectRatio(photoId: string, ratio: number) {
    set((state) => ({
      customAspectRatios: { ...state.customAspectRatios, [photoId]: ratio },
      aspectRatios: { ...state.aspectRatios, [photoId]: 'custom' },
      crops: { ...state.crops, [photoId]: undefined as unknown as PercentCrop },
      confirmedPhotos: { ...state.confirmedPhotos, [photoId]: false },
    }))
  },

  setCrop(photoId: string, crop: PercentCrop) {
    set((state) => ({
      crops: { ...state.crops, [photoId]: crop },
      // Unconfirm when crop changes
      confirmedPhotos: { ...state.confirmedPhotos, [photoId]: false },
    }))
  },

  confirmPhoto(photoId: string) {
    set((state) => ({
      confirmedPhotos: { ...state.confirmedPhotos, [photoId]: true },
    }))
  },

  unconfirmPhoto(photoId: string) {
    set((state) => ({
      confirmedPhotos: { ...state.confirmedPhotos, [photoId]: false },
    }))
  },

  setPhotoTag(photoId: string, tag: PhotoTag) {
    set((state) => ({
      photoTags: { ...state.photoTags, [photoId]: tag },
    }))
  },

  removePhotoTag(photoId: string) {
    set((state) => {
      const next = { ...state.photoTags }
      delete next[photoId]
      return { photoTags: next }
    })
  },

  setExportProgress(progress: { current: number; total: number } | null) {
    set({ exportProgress: progress })
  },

  reset() {
    const { photos } = get()
    photos.forEach((p) => URL.revokeObjectURL(p.objectUrl))
    set({
      photos: [],
      selectedPhotoId: null,
      aspectRatios: {},
      customAspectRatios: {},
      crops: {},
      confirmedPhotos: {},
      photoTags: {},
      exportProgress: null,
    })
  },

}))
