import { ImageCodec, createCanvas } from "./codec.js";

export class Clipboard {
  constructor() {
    this.image = null;
  }

  async copy(img) {
    this.image = img;
    try {
      const canvas = createCanvas(img.width, img.height);
      canvas.getContext("2d").putImageData(img, 0, 0);
      const blob = await ImageCodec.toBlob(canvas, "image/png");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    } catch {}
  }

  async read() {
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) return ImageCodec.decode(await item.getType(type));
      }
    } catch {}
    return this.image;
  }

  fromEvent(e) {
    const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
    return file ? ImageCodec.decode(file) : Promise.resolve(this.image);
  }
}
