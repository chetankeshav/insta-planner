# Photo Cropper for Instagram

A single-page app to batch-crop a folder of photos for Instagram. Built with React, TypeScript, and Vite. Chrome-only.

## Features

- **Folder selection** — pick a folder via the File System Access API (`showDirectoryPicker`). All valid images appear as thumbnails in a sidebar.
- **Per-photo aspect ratio** — each photo gets its own aspect ratio. Presets: 1:1, 4:5, 1.91:1, 9:16, plus a custom ratio input.
- **Crop editor** — draggable, resizable crop rectangle locked to the chosen ratio, with a rule-of-thirds grid and darkened overlay (powered by `react-image-crop`).
- **Preview** — hold the Preview button to see the cropped result in-place.
- **Confirm workflow** — explicitly confirm each crop before it's eligible for export. Changing the crop or aspect ratio auto-unconfirms.
- **Tags** — assign a color tag (10 predefined colors) to any photo. Tags show as a colored dot on the thumbnail.
- **Batch export** — export all confirmed photos as a ZIP of cropped JPEGs at original resolution.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Scaffolding | Vite |
| Framework | React + TypeScript |
| UI components | shadcn/ui (Radix + Tailwind CSS) |
| Crop interaction | react-image-crop |
| State management | Zustand |
| ZIP export | JSZip + file-saver |

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in Chrome.
