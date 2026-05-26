import { FolderPicker } from './components/FolderPicker'
import { AspectRatioSelector } from './components/AspectRatioSelector'
import { ExportButton } from './components/ExportButton'
import { ThumbnailGallery } from './components/ThumbnailGallery'
import { CropEditor } from './components/CropEditor'
import { Separator } from './components/ui/separator'

function App() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b px-4 py-2">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold tracking-tight">Photo Cropper</h1>
          <Separator orientation="vertical" className="h-6" />
          <FolderPicker />
        </div>
        <div className="flex items-center gap-4">
          <AspectRatioSelector />
          <Separator orientation="vertical" className="h-6" />
          <ExportButton />
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Thumbnails */}
        <aside className="w-64 shrink-0 border-r bg-muted/30">
          <ThumbnailGallery />
        </aside>

        {/* Editor Area */}
        <main className="flex-1 overflow-auto">
          <CropEditor />
        </main>
      </div>
    </div>
  )
}

export default App
