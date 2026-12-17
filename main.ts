// Fastest bulk IBAN checksum validator (ISO 13616 mod-97), pure Node stdlib.
//
// One pass over the input bytes. For each line the first four non-space
// characters (country code + check digits) are parsed first; the body is
// then folded into a running remainder two digits at a time. The rearranged
// IBAN number is body * 10^6 + head, and 10^6 mod 97 = 27, so the line is
// valid iff (body mod 97) * 27 + head is 1 mod 97. The remainder is reduced
// whenever it passes 10^6, which keeps every intermediate a small integer.
// Lines that are already decided (bad country code, bad check digits, a
// non-alphanumeric byte, or a 35th character) skip to the next newline with
// the native Buffer.indexOf instead of scanning byte by byte.
const fs = require('fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
let b = fs.readFileSync(inDir + '/' + name);
let n = b.length;
if (n && b[n - 1] != 10) {
  b = Buffer.concat([b, Buffer.from([10])]);
  n++;
}
// One answer line is at most 11 bytes; the input length is a generous first
// allocation (answers are shorter than the lines they answer, empty lines
// aside), grown on demand below.
let out = Buffer.allocUnsafe(n + 11);
let i = 0;
let o = 0;

while (i < n) {
  if (o + 11 > out.length) {
    const nb = Buffer.allocUnsafe(out.length * 2 + 11);
    nb.set(out.subarray(0, o));
    out = nb;
  }
  // Fast head: CCdd with no spaces, the common layout. (c | 32) folds A-Z
  // and a-z onto a-z; bytes outside both ranges land outside 0..25.
  let v0 = (b[i] | 32) - 97;
  let v1 = (b[i + 1] | 32) - 97;
  let d0 = b[i + 2] - 48;
  let d1 = b[i + 3] - 48;
  if (v0 >>> 0 <= 25 && v1 >>> 0 <= 25 && d0 >>> 0 <= 9 && d1 >>> 0 <= 9) {
    i += 4;
  } else {
    // Generic head: spaces may sit anywhere, and every failure mode has its
    // own answer (XX when the first two non-space bytes are not both ASCII
    // letters, CC INVALID when the check digits are not both digits).
    while (b[i] == 32) i++;
    const c = b[i];
    if (c == 10) {
      out[o++] = 88; out[o++] = 88; out[o++] = 32; out[o++] = 73;
      out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
      i++;
      continue;
    }
    v0 = (c | 32) - 97;
    if (v0 >>> 0 > 25) {
      out[o++] = 88; out[o++] = 88; out[o++] = 32; out[o++] = 73;
      out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
      i = b.indexOf(10, i) + 1;
      continue;
    }
    i++;
    while (b[i] == 32) i++;
    v1 = (b[i] | 32) - 97;
    if (v1 >>> 0 > 25) {
      out[o++] = 88; out[o++] = 88; out[o++] = 32; out[o++] = 73;
      out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
      i = b.indexOf(10, i) + 1;
      continue;
    }
    i++;
    while (b[i] == 32) i++;
    d0 = b[i] - 48;
    if (d0 >>> 0 > 9) {
      out[o++] = v0 + 65; out[o++] = v1 + 65; out[o++] = 32; out[o++] = 73;
      out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
      i = b.indexOf(10, i) + 1;
      continue;
    }
    i++;
    while (b[i] == 32) i++;
    d1 = b[i] - 48;
    if (d1 >>> 0 > 9) {
      out[o++] = v0 + 65; out[o++] = v1 + 65; out[o++] = 32; out[o++] = 73;
      out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76;
      out[o++] = 73; out[o++] = 68; out[o++] = 10;
      i = b.indexOf(10, i) + 1;
      continue;
    }
    i++;
  }

  // Head expansion: two letters (two digits each) and the check digits.
  const head = (v0 + 10) * 10000 + (v1 + 10) * 100 + d0 * 10 + d1;
  let rem = 0;
  let count = 4;
  let bad = 0;
  for (;;) {
    const c = b[i];
    if ((c - 48) >>> 0 <= 9) {
      const c2 = b[i + 1];
      if ((c2 - 48) >>> 0 <= 9) {
        rem = rem * 100 + (c - 48) * 10 + c2 - 48;
        count += 2;
        i += 2;
      } else {
        rem = rem * 10 + c - 48;
        count++;
        i++;
      }
    } else if (c == 32) {
      i++;
      continue;
    } else if (c == 10) {
      i++;
      break;
    } else {
      const v = (c | 32) - 97;
      if (v >>> 0 > 25) {
        bad = 1;
        i++;
        break;
      }
      // Letter pairs fold four expansion digits at once; reduce first so
      // rem * 10000 stays a small integer.
      const v2 = (b[i + 1] | 32) - 97;
      if (v2 >>> 0 <= 25) {
        if (rem > 100000) rem %= 97;
        rem = rem * 10000 + (v + 10) * 100 + v2 + 10;
        count += 2;
        i += 2;
      } else {
        rem = rem * 100 + v + 10;
        count++;
        i++;
      }
    }
    if (count > 34) {
      bad = 1;
      break;
    }
    if (rem > 1000000) rem %= 97;
  }
  if (bad) i = b.indexOf(10, i) + 1;

  if (!bad && count >= 15 && ((rem % 97) * 27 + head) % 97 == 1) {
    out[o++] = v0 + 65; out[o++] = v1 + 65; out[o++] = 32; out[o++] = 86;
    out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  } else {
    out[o++] = v0 + 65; out[o++] = v1 + 65; out[o++] = 32; out[o++] = 73;
    out[o++] = 78; out[o++] = 86; out[o++] = 65; out[o++] = 76;
    out[o++] = 73; out[o++] = 68; out[o++] = 10;
  }
}

fs.writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
