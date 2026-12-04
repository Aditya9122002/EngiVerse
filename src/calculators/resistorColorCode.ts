export type ResistorColor =
  | "black"
  | "brown"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "violet"
  | "grey"
  | "white"
  | "gold"
  | "silver"
  | "none";

export interface ResistorInput {
  bands: 4 | 5;
  band1: ResistorColor;
  band2: ResistorColor;
  band3?: ResistorColor;
  multiplier: ResistorColor;
  tolerance: ResistorColor;
}

export interface ResistorOutput {
  bands: 4 | 5;
  resistanceOhms: number;
  formattedResistance: string;
  tolerancePercent: number;
  minOhms: number;
  maxOhms: number;
  formattedRange: string;
  colors: ResistorColor[];
}

export const DIGIT_VALUES: Partial<Record<ResistorColor, number>> = {
  black: 0,
  brown: 1,
  red: 2,
  orange: 3,
  yellow: 4,
  green: 5,
  blue: 6,
  violet: 7,
  grey: 8,
  white: 9,
};

export const MULTIPLIER_VALUES: Partial<Record<ResistorColor, number>> = {
  black: 1,
  brown: 10,
  red: 100,
  orange: 1_000,
  yellow: 10_000,
  green: 100_000,
  blue: 1_000_000,
  violet: 10_000_000,
  grey: 100_000_000,
  white: 1_000_000_000,
  gold: 0.1,
  silver: 0.01,
};

export const TOLERANCE_VALUES: Partial<Record<ResistorColor, number>> = {
  brown: 1,
  red: 2,
  green: 0.5,
  blue: 0.25,
  violet: 0.1,
  grey: 0.05,
  gold: 5,
  silver: 10,
  none: 20,
};

export function formatOhms(ohms: number): string {
  if (ohms >= 1_000_000_000) return `${Number((ohms / 1_000_000_000).toPrecision(4))} GΩ`;
  if (ohms >= 1_000_000) return `${Number((ohms / 1_000_000).toPrecision(4))} MΩ`;
  if (ohms >= 1_000) return `${Number((ohms / 1_000).toPrecision(4))} kΩ`;
  return `${Number(ohms.toPrecision(4))} Ω`;
}

export function decodeResistorColorCode(input: ResistorInput): ResistorOutput {
  const d1 = DIGIT_VALUES[input.band1];
  const d2 = DIGIT_VALUES[input.band2];
  const mult = MULTIPLIER_VALUES[input.multiplier];
  const tol = TOLERANCE_VALUES[input.tolerance];

  if (d1 === undefined || d2 === undefined) {
    throw new Error("Invalid digit color for Band 1 or Band 2.");
  }
  if (mult === undefined) {
    throw new Error("Invalid multiplier color.");
  }
  if (tol === undefined) {
    throw new Error("Invalid tolerance color.");
  }

  let baseDigits: number;
  let colors: ResistorColor[];

  if (input.bands === 5) {
    const d3 = input.band3 ? DIGIT_VALUES[input.band3] : undefined;
    if (d3 === undefined) {
      throw new Error("5-band resistors require a valid digit color for Band 3.");
    }
    baseDigits = d1 * 100 + d2 * 10 + d3;
    colors = [input.band1, input.band2, input.band3!, input.multiplier, input.tolerance];
  } else {
    baseDigits = d1 * 10 + d2;
    colors = [input.band1, input.band2, input.multiplier, input.tolerance];
  }

  const resistanceOhms = baseDigits * mult;
  const minOhms = resistanceOhms * (1 - tol / 100);
  const maxOhms = resistanceOhms * (1 + tol / 100);

  return {
    bands: input.bands,
    resistanceOhms,
    formattedResistance: formatOhms(resistanceOhms),
    tolerancePercent: tol,
    minOhms,
    maxOhms,
    formattedRange: `${formatOhms(minOhms)} – ${formatOhms(maxOhms)}`,
    colors,
  };
}
