export type TrackId =
  | "electronics"
  | "computer-science"
  | "mechanical"
  | "civil"
  | "ai-ml";

export interface TrackDefinition {
  id: TrackId;
  name: string;
  shortDesc: string;
  exampleTools: [string, string];
  available: boolean;
  accentBg: string;
  accentText: string;
}

export const TRACKS: TrackDefinition[] = [
  {
    id: "electronics",
    name: "Electronics",
    shortDesc: "Circuits, protocol checksums, and component decoding.",
    exampleTools: ["CRC-16 Calculator", "Ohm's Law & Resistor Decoder"],
    available: true,
    accentBg: "bg-blue-50",
    accentText: "text-blue-700",
  },
  {
    id: "computer-science",
    name: "Computer Science",
    shortDesc: "Binary representation, radix math, and low-level logic.",
    exampleTools: ["Number Base Converter", "Bitwise Operations Lab"],
    available: true,
    accentBg: "bg-sky-50",
    accentText: "text-sky-700",
  },
  {
    id: "mechanical",
    name: "Mechanical",
    shortDesc: "Statics, gear trains, kinematics, and thermal transfer.",
    exampleTools: ["Beam Stress Analyzer", "Gear Ratio Designer"],
    available: false,
    accentBg: "bg-slate-100",
    accentText: "text-slate-600",
  },
  {
    id: "civil",
    name: "Civil",
    shortDesc: "Structural loads, concrete mixes, and hydrology.",
    exampleTools: ["Truss Load Estimator", "Concrete Mix Calculator"],
    available: false,
    accentBg: "bg-slate-100",
    accentText: "text-slate-600",
  },
  {
    id: "ai-ml",
    name: "AI and Machine Learning",
    shortDesc: "Loss landscapes, tensors, and neural layer math.",
    exampleTools: ["Gradient Descent Lab", "Softmax & Cross-Entropy"],
    available: false,
    accentBg: "bg-slate-100",
    accentText: "text-slate-600",
  },
];

export interface CalculatorLink {
  id: string;
  track: "electronics" | "computer-science";
  title: string;
  description: string;
  href: string;
}

export const CALCULATOR_LINKS: CalculatorLink[] = [
  {
    id: "crc",
    track: "electronics",
    title: "CRC-16 Calculator",
    description: "Verify serial & industrial frames with MODBUS, CCITT-FALSE, XMODEM, or ARC.",
    href: "/calculate/electronics/crc",
  },
  {
    id: "ohms-law",
    track: "electronics",
    title: "Ohm's Law Calculator",
    description: "Enter any two of Voltage, Current, Resistance, or Power to solve the rest.",
    href: "/calculate/electronics/ohms-law",
  },
  {
    id: "resistor",
    track: "electronics",
    title: "Resistor Colour Code Decoder",
    description: "Interactive 4-band and 5-band resistor color decoder with tolerance range.",
    href: "/calculate/electronics/resistor",
  },
  {
    id: "base-converter",
    track: "computer-science",
    title: "Number Base Converter",
    description: "Live-updating Binary, Decimal, Hexadecimal, and Octal radix conversions.",
    href: "/calculate/cs/base-converter",
  },
  {
    id: "bitwise",
    track: "computer-science",
    title: "Bitwise Operations Lab",
    description: "Inspect AND, OR, XOR, NOT, and bit shifts in binary across 8/16/32 bits.",
    href: "/calculate/cs/bitwise",
  },
];
