import type { PhotoFile, PhotoTag } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store";
import { cn } from "@/lib/utils";

function ThumbnailItem({
  photo,
  isSelected,
  isConfirmed,
  tag,
  onSelect,
}: {
  photo: PhotoFile;
  isSelected: boolean;
  isConfirmed: boolean;
  tag?: PhotoTag;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-md border p-2 text-left transition-colors hover:bg-accent",
        isSelected && "ring-2 ring-primary",
      )}
    >
      <div className="relative shrink-0">
        <img
          src={photo.objectUrl}
          alt={photo.name}
          className="h-auto w-20 rounded object-cover"
        />
        {tag && (
          <span
            className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-background"
            style={{ backgroundColor: tag.color }}
            title={tag.label}
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{photo.name}</p>
        {isConfirmed && (
          <Badge variant="default" className="mt-1 text-xs">
            confirmed
          </Badge>
        )}
      </div>
    </button>
  );
}

export function ThumbnailGallery() {
  const photos = useAppStore((s) => s.photos);
  const selectedPhotoId = useAppStore((s) => s.selectedPhotoId);
  const confirmedPhotos = useAppStore((s) => s.confirmedPhotos);
  const photoTags = useAppStore((s) => s.photoTags);
  const selectPhoto = useAppStore((s) => s.selectPhoto);

  if (photos.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
        No photos loaded
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-2 p-2">
        {photos.map((photo) => (
          <ThumbnailItem
            key={photo.id}
            photo={photo}
            isSelected={photo.id === selectedPhotoId}
            isConfirmed={confirmedPhotos[photo.id] ?? false}
            tag={photoTags[photo.id]}
            onSelect={() => selectPhoto(photo.id)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
