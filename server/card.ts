// An indexed PNG keeps social previews independent of hosted fonts and canvas.
const glyphs: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  Y: [17, 17, 10, 4, 4, 4, 4],
  $: [4, 15, 20, 14, 5, 30, 4],
  ".": [0, 0, 0, 0, 0, 6, 6],
  ",": [0, 0, 0, 0, 6, 6, 4],
  "0": [14, 17, 19, 21, 25, 17, 14],
  "1": [4, 12, 4, 4, 4, 4, 14],
  "2": [14, 17, 1, 2, 4, 8, 31],
  "3": [30, 1, 1, 14, 1, 1, 30],
  "4": [2, 6, 10, 18, 31, 2, 2],
  "5": [31, 16, 16, 30, 1, 1, 30],
  "6": [14, 16, 16, 30, 17, 17, 14],
  "7": [31, 1, 2, 4, 8, 8, 8],
  "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 1, 14],
};
const word = (n: number) => new Uint8Array([n >>> 24, n >>> 16, n >>> 8, n]);
function chunk(type: string, data: Uint8Array) {
  const bytes = new Uint8Array(data.length + 12);
  bytes.set(word(data.length));
  bytes.set(new TextEncoder().encode(type), 4);
  bytes.set(data, 8);
  let crc = -1;
  for (const b of bytes.subarray(4, -4)) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  bytes.set(word(~crc), bytes.length - 4);
  return bytes;
}
export async function card(saved: number, current: number) {
  const width = 1200,
    height = 630;
  const pixels = new Uint8Array((width + 1) * height);
  function rect(x: number, y: number, w: number, h: number, color: number) {
    for (let j = y; j < y + h; j++) {
      const offset = (width + 1) * j + x + 1;
      pixels.fill(color, offset, offset + w);
    }
  }
  function draw(
    label: string,
    x: number,
    y: number,
    size: number,
    color: number,
  ) {
    for (const c of label) {
      glyphs[c]?.forEach((row, j) => {
        for (let i = 0; i < 5; i++)
          if (row & (16 >> i))
            rect(x + i * size, y + j * size, size, size, color);
      });
      x += 6 * size;
    }
  }
  const amount = saved.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
  draw("TOKENTRIM", 76, 64, 7, 1);
  draw("LLM COST REPORT", 760, 76, 4, 2);
  rect(76, 153, 1048, 2, 4);
  draw("ESTIMATED MONTHLY SAVINGS", 76, 208, 5, 2);
  draw(
    amount,
    76,
    283,
    Math.min(21, Math.floor(1048 / (6 * amount.length))),
    3,
  );
  rect(76, 491, 1048, 20, 4);
  rect(76, 491, Math.round(1048 * Math.min(1, saved / current || 0)), 20, 1);
  draw("SAVED", 76, 540, 4, 1);
  draw("REMAINING COST", 790, 540, 4, 2);
  const stream = new Blob([pixels])
    .stream()
    .pipeThrough(new CompressionStream("deflate"));
  const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
  return new Blob(
    [
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk(
        "IHDR",
        new Uint8Array([...word(width), ...word(height), 8, 3, 0, 0, 0]),
      ),
      chunk(
        "PLTE",
        new Uint8Array([
          40, 29, 64, 255, 144, 94, 211, 191, 255, 255, 255, 255, 99, 76, 149,
        ]),
      ),
      chunk("IDAT", compressed),
      chunk("IEND", new Uint8Array()),
    ],
    { type: "image/png" },
  );
}
