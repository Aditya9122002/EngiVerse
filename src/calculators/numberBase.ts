export type NumberBase = 2 | 8 | 10 | 16;

export interface NumberBaseInput {
  value: string;
  fromBase: NumberBase;
}

export interface NumberBaseOutput {
  binary: string;
  octal: string;
  decimal: string;
  hexadecimal: string;
  bitLength: number;
  isNegative: boolean;
}

const VALIDATORS: Record<NumberBase, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^[0-9]+$/,
  16: /^[0-9a-fA-F]+$/,
};

function parseBigIntInBase(raw: string, base: NumberBase): bigint {
  let sign = 1n;
  let str = raw.trim().replace(/[\s_]+/g, "");

  if (str.startsWith("-")) {
    sign = -1n;
    str = str.slice(1);
  } else if (str.startsWith("+")) {
    str = str.slice(1);
  }

  if (base === 16 && /^0x/i.test(str)) str = str.slice(2);
  if (base === 2 && /^0b/i.test(str)) str = str.slice(2);
  if (base === 8 && /^0o/i.test(str)) str = str.slice(2);

  if (!str) {
    throw new Error("Enter a number to convert.");
  }
  if (!VALIDATORS[base].test(str)) {
    throw new Error(`Invalid character for base-${base}.`);
  }

  const radix = BigInt(base);
  let result = 0n;
  for (const ch of str.toLowerCase()) {
    const digit = parseInt(ch, base);
    result = result * radix + BigInt(digit);
  }
  return result * sign;
}

export function convertNumberBase(input: NumberBaseInput): NumberBaseOutput {
  const num = parseBigIntInBase(input.value, input.fromBase);
  const isNegative = num < 0n;
  const absNum = isNegative ? -num : num;
  const prefix = isNegative ? "-" : "";

  const rawBin = absNum.toString(2);

  return {
    binary: `${prefix}${rawBin}`,
    octal: `${prefix}${absNum.toString(8)}`,
    decimal: num.toString(10),
    hexadecimal: `${prefix}${absNum.toString(16).toUpperCase()}`,
    bitLength: absNum === 0n ? 1 : rawBin.length,
    isNegative,
  };
}
