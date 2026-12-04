export interface LessonItem {
  id: string;
  track: "electronics" | "computer-science";
  title: string;
  summary: string;
  keyTakeaway: string;
  formulaOrRule: string;
  calculatorHref: string;
  calculatorLabel: string;
}

export const LESSONS: LessonItem[] = [
  {
    id: "lesson-crc",
    track: "electronics",
    title: "Error Detection with CRC-16",
    summary:
      "Cyclic Redundancy Checks treat data frames as binary polynomials and divide them by a fixed generator polynomial to catch transmission noise.",
    keyTakeaway:
      "MODBUS and ARC reflect bits (LSB-first), while CCITT-FALSE and XMODEM process MSB-first.",
    formulaOrRule: "CRC = (Message × 2¹⁶) mod GeneratorPolynomial",
    calculatorHref: "/calculate/electronics/crc",
    calculatorLabel: "Open CRC-16 Calculator",
  },
  {
    id: "lesson-ohms",
    track: "electronics",
    title: "Ohm's Law & Electrical Power",
    summary:
      "Voltage drives current through resistance, while electrical power represents the rate at which energy is dissipated as heat or work.",
    keyTakeaway:
      "Knowing any two values among V, I, R, and P uniquely determines the remaining two.",
    formulaOrRule: "V = I × R   |   P = V × I = I² × R",
    calculatorHref: "/calculate/electronics/ohms-law",
    calculatorLabel: "Open Ohm's Law Calculator",
  },
  {
    id: "lesson-resistor",
    track: "electronics",
    title: "Reading Resistor Colour Bands",
    summary:
      "Axial resistors encode significant digits, a power-of-ten multiplier, and manufacturing tolerance using standardized IEC color bands.",
    keyTakeaway:
      "5-band precision resistors use 3 significant digits before the multiplier; 4-band uses 2.",
    formulaOrRule: "R = (Digits) × 10^(Multiplier) ± Tolerance%",
    calculatorHref: "/calculate/electronics/resistor",
    calculatorLabel: "Open Resistor Decoder",
  },
  {
    id: "lesson-bases",
    track: "computer-science",
    title: "Positional Number Systems",
    summary:
      "Computers store data in binary (base 2), while engineers group 3 bits into octal (base 8) or 4 bits (a nibble) into hexadecimal (base 16).",
    keyTakeaway:
      "Every hex digit maps cleanly to exactly 4 binary bits, making memory dumps compact.",
    formulaOrRule: "0xFF = 15×16¹ + 15×16⁰ = 255₁₀ = 11111111₂",
    calculatorHref: "/calculate/cs/base-converter",
    calculatorLabel: "Open Base Converter",
  },
  {
    id: "lesson-bitwise",
    track: "computer-science",
    title: "Bitwise Logic & Bit Masking",
    summary:
      "Bitwise operators act on individual bits in parallel—ideal for hardware registers, network subnet masks, and status flags.",
    keyTakeaway:
      "Use AND (&) to clear/test bits, OR (|) to set bits, and XOR (^) to toggle bits.",
    formulaOrRule: "Set bit k: x | (1 << k)   |   Clear bit k: x & ~(1 << k)",
    calculatorHref: "/calculate/cs/bitwise",
    calculatorLabel: "Open Bitwise Lab",
  },
];
