export interface QuizQuestion {
  id: string;
  track: "Electronics" | "Computer Science";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    track: "Electronics",
    question: "A 12 V source drives a 4 Ω resistor. What power is dissipated by the resistor?",
    options: ["3 W", "16 W", "36 W", "48 W"],
    correctIndex: 2,
    explanation: "Using P = V² / R = 12² / 4 = 144 / 4 = 36 W.",
  },
  {
    id: "q2",
    track: "Electronics",
    question: "What is the nominal resistance of a 4-band resistor coloured Yellow, Violet, Red, Gold?",
    options: ["470 Ω ±5%", "4.7 kΩ ±5%", "47 kΩ ±5%", "4.7 kΩ ±10%"],
    correctIndex: 1,
    explanation: "Yellow = 4, Violet = 7, Red multiplier = ×100 → 47 × 100 = 4,700 Ω (4.7 kΩ), Gold = ±5%.",
  },
  {
    id: "q3",
    track: "Electronics",
    question: "Which CRC-16 variant uses initial value 0xFFFF and reflected input/output with poly 0x8005?",
    options: ["CRC-16/XMODEM", "CRC-16/CCITT-FALSE", "CRC-16/MODBUS", "CRC-16/ARC"],
    correctIndex: 2,
    explanation: "CRC-16/MODBUS initializes to 0xFFFF and uses reflected 0x8005 (0xA001).",
  },
  {
    id: "q4",
    track: "Computer Science",
    question: "What is the hexadecimal representation of binary 1011 0110?",
    options: ["0xA6", "0xB6", "0xB5", "0xC6"],
    correctIndex: 1,
    explanation: "1011₂ = 11 = B in hex, and 0110₂ = 6, giving 0xB6.",
  },
  {
    id: "q5",
    track: "Computer Science",
    question: "In 8-bit arithmetic, what is (0b11001010 ^ 0b11110000)?",
    options: ["0b00111010", "0b11000000", "0b11111010", "0b00110101"],
    correctIndex: 0,
    explanation: "XOR outputs 1 only where bits differ: top nibble flips (1100 ^ 1111 = 0011), bottom stays 1010.",
  },
];
