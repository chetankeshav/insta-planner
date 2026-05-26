import { useState } from "react";
import { FolderOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store";

export function FolderPicker() {
  const [folderName, setFolderName] = useState<string | null>(null);
  const photos = useAppStore((s) => s.photos);
  const loadPhotos = useAppStore((s) => s.loadPhotos);
  const reset = useAppStore((s) => s.reset);

  const handlePickFolder = async () => {
    try {
      const dirHandle = await (window as any).showDirectoryPicker();
      const files: File[] = [];

      for await (const entry of dirHandle.values()) {
        if (entry.kind === "file") {
          const file = await entry.getFile();
          if (file.type.startsWith("image/")) {
            files.push(file);
          }
        }
      }

      if (files.length > 0) {
        setFolderName(dirHandle.name);
        await loadPhotos(files);
      }
    } catch {
      // User cancelled the picker
    }
  };

  const handleClear = () => {
    reset();
    setFolderName(null);
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={handlePickFolder}>
        <FolderOpen className="mr-2 h-4 w-4" />
        {folderName ?? "Open Folder"}
      </Button>
      {photos.length > 0 && (
        <Button variant="ghost" size="sm" onClick={handleClear}>
          <X className="mr-2 h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  );
}
