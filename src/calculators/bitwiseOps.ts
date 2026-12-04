export type BitWidth = 8 | 16 | 32;
export type BitwiseInputBase = 2 | 10 | 16;

export interface BitwiseInput {
  operandA: string;
  operandB: string;
  inputBase: BitwiseInputBase;
  bitWidth: BitWidth;
  shiftAmount: number;
}

export interface BitwiseOperationResult {
  label: string;
  expression: string;
  decimal: number;
  hex: string;
  binary: string;
}

export interface BitwiseOutput {
  bitWidth: BitWidth;
  operandA: BitwiseOperationResult;
  operandB: BitwiseOperationResult;
  operations: BitwiseOperationResult[];
}

function parseMaskedInt(raw: string, base: BitwiseInputBase, bitWidth: BitWidth): number {
  const cleaned = raw
    .trim()
    .replace(/^0[bx]/i, "")
    .replace(/[\s_]+/g, "");

  if (!cleaned) {
    throw new Error("Both operands must be provided.");
  }

  const regex =
    base === 2 ? /^[01]+$/ : base === 10 ? /^-?[0-9]+$/ : /^[0-9a-fA-F]+$/;

  if (!regex.test(cleaned)) {
    throw new Error(`Invalid base-${base} operand: "${raw}"`);
  }

  const parsed = parseInt(cleaned, base);
  if (!Number.isFinite(parsed)) {
    throw new Error("Operand is out of numeric range.");
  }

  const mask = bitWidth === 32 ? 0xffffffff : (1 << bitWidth) - 1;
  return (parsed & mask) >>> 0;
}

function formatResult(
  label: string,
  expression: string,
  value: number,
  bitWidth: BitWidth
): BitwiseOperationResult {
  const mask = bitWidth === 32 ? 0xffffffff : (1 << bitWidth) - 1;
  const masked = (value & mask) >>> 0;
  const hexDigits = bitWidth / 4;
  const rawBin = masked.toString(2).padStart(bitWidth, "0");
  const groupedBin = rawBin.replace(/(.{4})/g, "$1 ").trim();

  return {
    label,
    expression,
    decimal: masked,
    hex: `0x${masked.toString(16).toUpperCase().padStart(hexDigits, "0")}`,
    binary: groupedBin,
  };
}

export function computeBitwiseOperations(input: BitwiseInput): BitwiseOutput {
  const { bitWidth } = input;
  const shift = Math.max(0, Math.min(bitWidth - 1, Math.floor(input.shiftAmount || 0)));

  const a = parseMaskedInt(input.operandA, input.inputBase, bitWidth);
  const b = parseMaskedInt(input.operandB, input.inputBase, bitWidth);

  return {
    bitWidth,
    operandA: formatResult("Operand A", "A", a, bitWidth),
    operandB: formatResult("Operand B", "B", b, bitWidth),
    operations: [
      formatResult("AND", "A & B", a & b, bitWidth),
      formatResult("OR", "A | B", a | b, bitWidth),
      formatResult("XOR", "A ^ B", a ^ b, bitWidth),
      formatResult("NOT A", "~A", ~a, bitWidth),
      formatResult("NOT B", "~B", ~b, bitWidth),
      formatResult("Left Shift", `A << ${shift}`, a << shift, bitWidth),
      formatResult("Logical Right Shift", `A >>> ${shift}`, a >>> shift, bitWidth),
    ],
  };
}
