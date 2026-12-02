"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Skeleton } from "@sparkyidea/ui/components/skeleton";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { useDataViewImage } from "@/registry/base-nova/lib/dataview/image";

const IMAGE_EXTENSION_REGEX = /\.(jpg|jpeg|png|gif|webp|svg|bmp)(\?|#|$)/i;
const NON_IMAGE_EXTENSION_REGEX =
  /\.(pdf|doc|docx|xls|xlsx|zip|txt|csv|mp4|mov|avi)(\?|#|$)/i;
const ANY_EXTENSION_REGEX = /\.\w+(\?|#|$)/;
const ROOT_SLOT = "dataview-property-files-media";

interface FilesMediaPropertyProps {
  className?: string;
  value: string | string[] | null | undefined;
}

export function FilesMediaProperty({
  value,
  className,
}: FilesMediaPropertyProps) {
  const labels = useDataViewLabels();

  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return renderFile(value, labels.openFile, className, ROOT_SLOT);
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return null;
    }

    return (
      <div className={cn("flex gap-2", className)} data-slot={ROOT_SLOT}>
        {value.map((url) => (
          <div className="shrink-0" key={url}>
            {renderFile(url, labels.openFile)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <span className={cn("text-sm", className)} data-slot={ROOT_SLOT}>
      {String(value)}
    </span>
  );
}

function renderFile(
  url: string,
  fileLabel: string,
  className?: string,
  slot?: string
) {
  if (!checkIsImage(url)) {
    return (
      <a
        aria-label={fileLabel}
        className={cn(
          "inline-flex h-[26px] w-[26px] items-center justify-center rounded border border-border bg-muted hover:bg-muted/80",
          className
        )}
        data-slot={slot}
        href={url}
        onClick={(e) => e.stopPropagation()}
        rel="noopener noreferrer"
        target="_blank"
      >
        <IconPlaceholder
          className="h-4 w-4 text-muted-foreground"
          hugeicons="File01Icon"
          lucide="FileIcon"
          phosphor="FileIcon"
          remixicon="RiFileLine"
          tabler="IconFile"
        />
      </a>
    );
  }

  return <ImageThumbnail className={className} slot={slot} url={url} />;
}

interface ImageThumbnailProps {
  className?: string;
  slot?: string;
  url: string;
}

function ImageThumbnail({ url, className, slot }: ImageThumbnailProps) {
  const Image = useDataViewImage();
  const labels = useDataViewLabels();
  const [isLoaded, setIsLoaded] = useState(false);
  const linkRef = useRef<HTMLAnchorElement>(null);

  // A server-rendered image can finish loading before hydration attaches
  // onLoad, so check whether it is already complete.
  useEffect(() => {
    const img = linkRef.current?.querySelector("img");
    if (img?.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, []);

  return (
    <a
      className={cn(
        "relative inline-block h-[26px] min-w-[26px] shrink-0 overflow-hidden rounded align-top hover:opacity-80",
        className
      )}
      data-slot={slot}
      href={url}
      onClick={(e) => e.stopPropagation()}
      ref={linkRef}
      rel="noopener noreferrer"
      target="_blank"
    >
      {!isLoaded && <Skeleton className="absolute inset-0 rounded" />}
      <Image
        alt={labels.media}
        className={cn(
          "h-[26px] w-auto object-contain transition-opacity",
          isLoaded ? "opacity-100" : "opacity-0"
        )}
        onLoad={() => setIsLoaded(true)}
        src={url}
      />
    </a>
  );
}

function checkIsImage(url: string): boolean {
  if (IMAGE_EXTENSION_REGEX.test(url)) {
    return true;
  }

  if (NON_IMAGE_EXTENSION_REGEX.test(url)) {
    return false;
  }

  return !ANY_EXTENSION_REGEX.test(url);
}
