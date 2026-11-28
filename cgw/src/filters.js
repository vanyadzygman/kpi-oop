// Фільтр обробки зображення: отримує ImageData і повертає ImageData
export class Filter {
  constructor(name) {
    this.name = name;
  }

  apply(img) {
    return img;
  }
}

// Точковий фільтр: новий колір пікселя залежить лише від його старого кольору
export class PixelFilter extends Filter {
  constructor(name, fn) {
    super(name);
    this.fn = fn;
  }

  apply(img) {
    const d = img.data; // Uint8ClampedArray сам обрізає значення до 0..255
    for (let i = 0; i < d.length; i += 4) {
      [d[i], d[i + 1], d[i + 2]] = this.fn(d[i], d[i + 1], d[i + 2]);
    }
    return img;
  }
}

// Згортка з ядром 3×3: новий колір — зважена сума кольорів сусідніх пікселів
export class ConvolutionFilter extends Filter {
  constructor(name, kernel, divisor = 1) {
    super(name);
    this.kernel = kernel;
    this.divisor = divisor;
  }

  apply({ width: w, height: h, data: src }) {
    const out = new ImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0;
        for (let j = 0; j < 9; j++) {
          const sx = Math.min(w - 1, Math.max(0, x + (j % 3) - 1)); // на краях повторюємо
          const sy = Math.min(h - 1, Math.max(0, y + Math.floor(j / 3) - 1)); // крайній піксель
          const i = (sy * w + sx) * 4, k = this.kernel[j];
          r += src[i] * k;
          g += src[i + 1] * k;
          b += src[i + 2] * k;
        }
        const o = (y * w + x) * 4;
        out.data.set([r / this.divisor, g / this.divisor, b / this.divisor, 255], o);
      }
    }
    return out;
  }
}

const gray = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const contrast = (k) => (r, g, b) => [r, g, b].map((v) => (v - 128) * k + 128);

export const FILTERS = [
  new PixelFilter("Відтінки сірого", (r, g, b) => Array(3).fill(gray(r, g, b))),
  new PixelFilter("Негатив", (r, g, b) => [255 - r, 255 - g, 255 - b]),
  new PixelFilter("Сепія", (r, g, b) => [
    0.393 * r + 0.769 * g + 0.189 * b,
    0.349 * r + 0.686 * g + 0.168 * b,
    0.272 * r + 0.534 * g + 0.131 * b,
  ]),
  null,
  new PixelFilter("Яскравість +", (r, g, b) => [r + 20, g + 20, b + 20]),
  new PixelFilter("Яскравість −", (r, g, b) => [r - 20, g - 20, b - 20]),
  new PixelFilter("Контраст +", contrast(1.25)),
  new PixelFilter("Контраст −", contrast(0.8)),
  null,
  new ConvolutionFilter("Розмиття", [1, 2, 1, 2, 4, 2, 1, 2, 1], 16),
  new ConvolutionFilter("Різкість", [0, -1, 0, -1, 5, -1, 0, -1, 0]),
  new ConvolutionFilter("Контури", [-1, -1, -1, -1, 8, -1, -1, -1, -1]),
  new ConvolutionFilter("Тиснення", [-2, -1, 0, -1, 1, 1, 0, 1, 2]),
];
