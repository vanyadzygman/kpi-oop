const WRITABLE = ["bmp", "png", "jpg", "jpeg", "webp"];

export function createCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const extension = (name) => name.split(".").pop().toLowerCase();

export class ImageCodec {
  static canWrite(name) {
    return WRITABLE.includes(extension(name));
  }

  static async decode(blob) {
    const bitmap = await createImageBitmap(blob);
    const ctx = createCanvas(bitmap.width, bitmap.height).getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, 0, 0);
    return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
  }

  static encode(canvas, name) {
    const ext = extension(name);
    if (ext === "png") return ImageCodec.toBlob(canvas, "image/png");
    if (ext === "webp") return ImageCodec.toBlob(canvas, "image/webp", 0.92);
    if (ext === "jpg" || ext === "jpeg")
      return ImageCodec.toBlob(canvas, "image/jpeg", 0.92);
    const img = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    return Promise.resolve(ImageCodec.encodeBmp(img));
  }

  static toBlob(canvas, type, quality) {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  }

  static encodeBmp({ width, height, data }) {
    const rowSize = Math.ceil((width * 3) / 4) * 4;
    const size = 54 + rowSize * height;
    const view = new DataView(new ArrayBuffer(size));
    view.setUint16(0, 0x4d42, true);
    view.setUint32(2, size, true);
    view.setUint32(10, 54, true);
    view.setUint32(14, 40, true);
    view.setInt32(18, width, true);
    view.setInt32(22, height, true);
    view.setUint16(26, 1, true);
    view.setUint16(28, 24, true);
    view.setUint32(34, rowSize * height, true);
    view.setInt32(38, 2835, true);
    view.setInt32(42, 2835, true);
    const bytes = new Uint8Array(view.buffer);
    for (let y = 0; y < height; y++) {
      let p = 54 + (height - 1 - y) * rowSize;
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        bytes[p++] = data[i + 2];
        bytes[p++] = data[i + 1];
        bytes[p++] = data[i];
      }
    }
    return new Blob([bytes], { type: "image/bmp" });
  }
}
