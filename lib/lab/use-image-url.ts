"use client";

import { useEffect, useState } from "react";
import { loadImageBlob } from "@/lib/lab/image-db";

/** Resolves a stored screenshot to a display-ready object URL and cleans it up on unmount. */
export function useImageUrl(imageId: string | undefined) {
  const [url, setUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!imageId) return;
    let objectUrl: string | undefined;
    let cancelled = false;
    loadImageBlob(imageId).then((blob) => {
      if (cancelled || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId]);

  return url;
}
