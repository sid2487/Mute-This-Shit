import sharp from "sharp";

export async function computePHashFromBase64(base64: string): Promise<string> {
  const buffer = Buffer.from(base64.split(",")[1], "base64");

  // Step 1 — Resize to 32x32 (recommended for pHash)
  const resized = await sharp(buffer)
    .resize(32, 32, { fit: "fill" })
    .grayscale()
    .raw()
    .toBuffer();

  // Step 2 — Convert 1024 pixels → array of grayscale values
  const pixels = Array.from(resized);

  // Step 3 — Calculate average pixel brightness
  const avg =
    pixels.reduce((sum: number, n: number) => sum + n, 0) / pixels.length;

  // Step 4 — Generate hash: 1 if pixel > avg else 0
  const bits = pixels.map((n) => (n > avg ? 1 : 0));

  // Step 5 — Convert bits → hex string (actual pHash)
  const hex = [];
  for (let i = 0; i < bits.length; i += 4) {
    const chunk = bits.slice(i, i + 4).join("");
    hex.push(parseInt(chunk, 2).toString(16));
  }

  return hex.join("");
}
