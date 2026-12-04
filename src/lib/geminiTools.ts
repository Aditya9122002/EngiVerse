import type { FunctionDeclaration } from "@google/genai";
import {
  calculateCrc16,
  calculateOhmsLaw,
  computeBitwiseOperations,
  convertNumberBase,
  decodeResistorColorCode,
} from "@/calculators";
import type {
  BitwiseInputBase,
  BitWidth,
  Crc16Algorithm,
  NumberBase,
  ResistorColor,
} from "@/calculators";

export const TUTOR_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "calculate_crc",
    description:
      "Calculate a 16-bit CRC checksum from hexadecimal data bytes using CRC-16/MODBUS, CRC-16/CCITT-FALSE, CRC-16/XMODEM, or CRC-16/ARC.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        data_hex: {
          type: "string",
          description:
            "Hexadecimal data bytes separated by spaces or continuous (e.g., '31 32 33 34 35 36 37 38 39' or '01030000000A').",
        },
        algorithm: {
          type: "string",
          enum: [
            "CRC-16/MODBUS",
            "CRC-16/CCITT-FALSE",
            "CRC-16/XMODEM",
            "CRC-16/ARC",
          ],
          description: "The CRC-16 algorithm variant to use.",
        },
      },
      required: ["data_hex", "algorithm"],
    },
  },
  {
    name: "ohms_law",
    description:
      "Solve Ohm's Law and electrical power. Provide exactly two known values among voltage (V), current (A), resistance (Ohms), and power (W) to compute the remaining two.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        voltage: { type: "number", description: "Voltage in Volts (V), if known." },
        current: { type: "number", description: "Current in Amperes (A), if known." },
        resistance: { type: "number", description: "Resistance in Ohms, if known." },
        power: { type: "number", description: "Power in Watts (W), if known." },
      },
    },
  },
  {
    name: "decode_resistor",
    description:
      "Decode a 4-band or 5-band axial resistor colour code into resistance in Ohms and tolerance range.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        bands: {
          type: "array",
          items: { type: "string" },
          description:
            "Ordered list of 4 or 5 band colour names (e.g., ['yellow', 'violet', 'red', 'gold'] or ['brown', 'black', 'black', 'red', 'brown']).",
        },
      },
      required: ["bands"],
    },
  },
  {
    name: "convert_number_base",
    description:
      "Convert an integer between Binary (2), Octal (8), Decimal (10), and Hexadecimal (16).",
    parametersJsonSchema: {
      type: "object",
      properties: {
        value: {
          type: "string",
          description: "The integer value to convert (e.g., '10101100', 'AC', '172').",
        },
        from_base: {
          type: "number",
          enum: [2, 8, 10, 16],
          description: "Source radix: 2, 8, 10, or 16.",
        },
        to_base: {
          type: "number",
          enum: [2, 8, 10, 16],
          description: "Target radix: 2, 8, 10, or 16.",
        },
      },
      required: ["value", "from_base", "to_base"],
    },
  },
  {
    name: "bitwise_operation",
    description:
      "Perform a bitwise operation (AND, OR, XOR, NOT, LEFT_SHIFT, RIGHT_SHIFT) on operands and return binary, hex, and decimal results.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        a: {
          type: "string",
          description:
            "First operand. Prefix with 0b for binary or 0x for hex, or pass plain decimal (e.g., '0b10101100', '0xAC', '172').",
        },
        b: {
          type: "string",
          description:
            "Second operand (or shift bit count for LEFT_SHIFT / RIGHT_SHIFT). Optional for NOT.",
        },
        operation: {
          type: "string",
          enum: ["AND", "OR", "XOR", "NOT", "LEFT_SHIFT", "RIGHT_SHIFT"],
          description: "Bitwise operation to perform.",
        },
      },
      required: ["a", "operation"],
    },
  },
];

function normalizeCrcAlgorithm(alg: string): Crc16Algorithm {
  const upper = String(alg || "").toUpperCase().trim();
  if (upper.includes("MODBUS")) return "CRC-16/MODBUS";
  if (upper.includes("CCITT")) return "CRC-16/CCITT-FALSE";
  if (upper.includes("XMODEM")) return "CRC-16/XMODEM";
  if (upper.includes("ARC")) return "CRC-16/ARC";
  return "CRC-16/MODBUS";
}

function normalizeBase(base: unknown): NumberBase {
  const s = String(base).toLowerCase().trim();
  if (s === "2" || s.includes("bin")) return 2;
  if (s === "8" || s.includes("oct")) return 8;
  if (s === "16" || s.includes("hex")) return 16;
  return 10;
}

function detectOperandBase(raw: string): BitwiseInputBase {
  const t = raw.trim().toLowerCase();
  if (t.startsWith("0b")) return 2;
  if (t.startsWith("0x")) return 16;
  return 10;
}

function parseShiftCount(raw: string | undefined): number {
  if (!raw) return 1;
  const trimmed = raw.trim();
  if (/^0b/i.test(trimmed)) return parseInt(trimmed.slice(2), 2);
  if (/^0x/i.test(trimmed)) return parseInt(trimmed.slice(2), 16);
  return parseInt(trimmed, 10);
}

export function executeCalculatorTool(
  name: string,
  args: Record<string, unknown>
): Record<string, unknown> {
  try {
    switch (name) {
      case "calculate_crc": {
        const dataHex = String(args.data_hex ?? "");
        const algorithm = normalizeCrcAlgorithm(String(args.algorithm ?? "CRC-16/MODBUS"));
        const res = calculateCrc16({ hexBytes: dataHex, algorithm });
        return { ok: true, ...res };
      }

      case "ohms_law": {
        const toOptNum = (v: unknown) =>
          v === null || v === undefined || v === "" ? undefined : Number(v);
        const res = calculateOhmsLaw({
          voltage: toOptNum(args.voltage),
          current: toOptNum(args.current),
          resistance: toOptNum(args.resistance),
          power: toOptNum(args.power),
        });
        return { ok: true, ...res };
      }

      case "decode_resistor": {
        const rawBands = Array.isArray(args.bands)
          ? args.bands.map((b) => String(b).trim().toLowerCase() as ResistorColor)
          : [];

        if (rawBands.length === 3) {
          const res = decodeResistorColorCode({
            bands: 4,
            band1: rawBands[0],
            band2: rawBands[1],
            multiplier: rawBands[2],
            tolerance: "none",
          });
          return { ok: true, ...res };
        }
        if (rawBands.length === 4) {
          const res = decodeResistorColorCode({
            bands: 4,
            band1: rawBands[0],
            band2: rawBands[1],
            multiplier: rawBands[2],
            tolerance: rawBands[3],
          });
          return { ok: true, ...res };
        }
        if (rawBands.length === 5) {
          const res = decodeResistorColorCode({
            bands: 5,
            band1: rawBands[0],
            band2: rawBands[1],
            band3: rawBands[2],
            multiplier: rawBands[3],
            tolerance: rawBands[4],
          });
          return { ok: true, ...res };
        }
        return {
          ok: false,
          error: "Provide 4 or 5 band colour names in bands[].",
        };
      }

      case "convert_number_base": {
        const value = String(args.value ?? "");
        const fromBase = normalizeBase(args.from_base);
        const toBase = normalizeBase(args.to_base);
        const res = convertNumberBase({ value, fromBase });
        const targetMap: Record<NumberBase, string> = {
          2: res.binary,
          8: res.octal,
          10: res.decimal,
          16: res.hexadecimal,
        };
        return {
          ok: true,
          from_base: fromBase,
          to_base: toBase,
          converted_value: targetMap[toBase],
          ...res,
        };
      }

      case "bitwise_operation": {
        const rawA = String(args.a ?? "0").trim();
        const op = String(args.operation ?? "AND").toUpperCase().trim();
        const rawB = args.b !== undefined ? String(args.b).trim() : "0";

        const baseA = detectOperandBase(rawA);
        const isShift = op === "LEFT_SHIFT" || op === "RIGHT_SHIFT";
        const shiftAmount = isShift ? parseShiftCount(rawB) : 1;

        // Normalize B into baseA if needed by converting decimal/hex/bin to baseA
        let normalizedB = rawB;
        if (isShift || op === "NOT") {
          normalizedB = "0";
        } else {
          const baseB = detectOperandBase(rawB);
          if (baseB !== baseA) {
            const conv = convertNumberBase({ value: rawB, fromBase: baseB });
            normalizedB =
              baseA === 2
                ? conv.binary
                : baseA === 16
                ? conv.hexadecimal
                : conv.decimal;
          }
        }

        const bitWidth: BitWidth =
          rawA.replace(/^0[bx]/i, "").length > 8 && baseA === 2 ? 16 : 8;

        const out = computeBitwiseOperations({
          operandA: rawA,
          operandB: normalizedB,
          inputBase: baseA,
          bitWidth,
          shiftAmount,
        });

        const opIndexMap: Record<string, number> = {
          AND: 0,
          OR: 1,
          XOR: 2,
          NOT: 3,
          LEFT_SHIFT: 5,
          RIGHT_SHIFT: 6,
        };
        const picked = out.operations[opIndexMap[op] ?? 0];

        return {
          ok: true,
          operation: op,
          operandA: out.operandA,
          operandB: isShift ? { shiftAmount } : out.operandB,
          result: picked,
          bitWidth: out.bitWidth,
        };
      }

      default:
        return { ok: false, error: `Unknown calculator tool: ${name}` };
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Calculation failed.",
    };
  }
}
