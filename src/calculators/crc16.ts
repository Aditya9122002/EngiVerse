export type Crc16Algorithm =
  | "CRC-16/MODBUS"
  | "CRC-16/CCITT-FALSE"
  | "CRC-16/XMODEM"
  | "CRC-16/ARC";

export interface Crc16Input {
  hexBytes: string;
  algorithm: Crc16Algorithm;
}

export interface Crc16Output {
  algorithm: Crc16Algorithm;
  bytesParsed: string[];
  byteCount: number;
  crcHex: string;
  crcDecimal: number;
  crcBinary: string;
  polynomialHex: string;
  initHex: string;
  reflected: boolean;
}

interface Crc16Spec {
  poly: number;
  init: number;
  refIn: boolean;
  refOut: boolean;
  xorOut: number;
}

const CRC16_SPECS: Record<Crc16Algorithm, Crc16Spec> = {
  "CRC-16/MODBUS": {
    poly: 0x8005,
    init: 0xffff,
    refIn: true,
    refOut: true,
    xorOut: 0x0000,
  },
  "CRC-16/CCITT-FALSE": {
    poly: 0x1021,
    init: 0xffff,
    refIn: false,
    refOut: false,
    xorOut: 0x0000,
  },
  "CRC-16/XMODEM": {
    poly: 0x1021,
    init: 0x0000,
    refIn: false,
    refOut: false,
    xorOut: 0x0000,
  },
  "CRC-16/ARC": {
    poly: 0x8005,
    init: 0x0000,
    refIn: true,
    refOut: true,
    xorOut: 0x0000,
  },
};

function reflect16(val: number): number {
  let res = 0;
  for (let i = 0; i < 16; i++) {
    if ((val >> i) & 1) {
      res |= 1 << (15 - i);
    }
  }
  return res & 0xffff;
}

function parseHexBytes(raw: string): number[] {
  const cleaned = raw
    .replace(/0x/gi, "")
    .replace(/[\s,:-]+/g, "")
    .trim();

  if (!cleaned) {
    throw new Error("Please enter at least one hexadecimal byte.");
  }
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) {
    throw new Error("Input contains non-hexadecimal characters (allowed: 0-9, A-F).");
  }
  if (cleaned.length % 2 !== 0) {
    throw new Error("Hex string must have an even number of digits (e.g., 0A 1F).");
  }

  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
  }
  return bytes;
}

export function calculateCrc16(input: Crc16Input): Crc16Output {
  const spec = CRC16_SPECS[input.algorithm];
  if (!spec) {
    throw new Error(`Unsupported CRC algorithm: ${input.algorithm}`);
  }

  const bytes = parseHexBytes(input.hexBytes);
  let crc = spec.init;

  if (spec.refIn && spec.refOut) {
    const reflectedPoly = reflect16(spec.poly);
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) {
        if (crc & 0x0001) {
          crc = (crc >>> 1) ^ reflectedPoly;
        } else {
          crc = crc >>> 1;
        }
      }
    }
  } else {
    for (const byte of bytes) {
      crc ^= byte << 8;
      for (let bit = 0; bit < 8; bit++) {
        if (crc & 0x8000) {
          crc = ((crc << 1) ^ spec.poly) & 0xffff;
        } else {
          crc = (crc << 1) & 0xffff;
        }
      }
    }
  }

  crc = (crc ^ spec.xorOut) & 0xffff;

  return {
    algorithm: input.algorithm,
    bytesParsed: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")),
    byteCount: bytes.length,
    crcHex: `0x${crc.toString(16).toUpperCase().padStart(4, "0")}`,
    crcDecimal: crc,
    crcBinary: crc.toString(2).padStart(16, "0").replace(/(.{4})/g, "$1 ").trim(),
    polynomialHex: `0x${spec.poly.toString(16).toUpperCase().padStart(4, "0")}`,
    initHex: `0x${spec.init.toString(16).toUpperCase().padStart(4, "0")}`,
    reflected: spec.refIn,
  };
}
