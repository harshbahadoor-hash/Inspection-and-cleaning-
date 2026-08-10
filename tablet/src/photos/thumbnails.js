/** Generate 200px JPEG thumbnail data URL from full data URL */
export function makeThumbnailDataUrl(dataUrl, maxSize = 200) {
  return new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      resolve(dataUrl);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.55));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

export async function enrichPhotoRecord(record) {
  if (!record.thumbDataUrl && record.dataUrl) {
    try {
      record.thumbDataUrl = await makeThumbnailDataUrl(record.dataUrl);
    } catch (e) {
      console.warn("thumbnail generation failed", e);
    }
  }
  return record;
}

export function photoDisplayUrl(record, preferThumb = true) {
  if (!record) return null;
  if (preferThumb && record.thumbDataUrl) return record.thumbDataUrl;
  return record.dataUrl || null;
}
