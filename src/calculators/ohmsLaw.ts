export interface OhmsLawInput {
  voltage?: number;
  current?: number;
  resistance?: number;
  power?: number;
}

export interface OhmsLawOutput {
  voltage: number;
  current: number;
  resistance: number;
  power: number;
  givenParameters: Array<"V" | "I" | "R" | "P">;
  formulasUsed: string[];
}

function isValidNumber(n: number | undefined): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

export function calculateOhmsLaw(input: OhmsLawInput): OhmsLawOutput {
  const hasV = isValidNumber(input.voltage);
  const hasI = isValidNumber(input.current);
  const hasR = isValidNumber(input.resistance);
  const hasP = isValidNumber(input.power);

  const count = [hasV, hasI, hasR, hasP].filter(Boolean).length;
  if (count !== 2) {
    throw new Error("Enter exactly two known parameters among V, I, R, and P.");
  }

  if (
    (hasV && input.voltage! < 0) ||
    (hasI && input.current! < 0) ||
    (hasR && input.resistance! < 0) ||
    (hasP && input.power! < 0)
  ) {
    throw new Error("Values must be non-negative.");
  }

  let V = input.voltage ?? 0;
  let I = input.current ?? 0;
  let R = input.resistance ?? 0;
  let P = input.power ?? 0;
  const givenParameters: Array<"V" | "I" | "R" | "P"> = [];
  const formulasUsed: string[] = [];

  if (hasV && hasI) {
    if (I === 0) throw new Error("Current (I) cannot be 0 when computing resistance.");
    givenParameters.push("V", "I");
    R = V / I;
    P = V * I;
    formulasUsed.push("R = V / I", "P = V × I");
  } else if (hasV && hasR) {
    if (R === 0) throw new Error("Resistance (R) cannot be 0.");
    givenParameters.push("V", "R");
    I = V / R;
    P = (V * V) / R;
    formulasUsed.push("I = V / R", "P = V² / R");
  } else if (hasV && hasP) {
    if (V === 0) throw new Error("Voltage (V) cannot be 0 when computing I and R from P.");
    givenParameters.push("V", "P");
    I = P / V;
    R = (V * V) / P;
    formulasUsed.push("I = P / V", "R = V² / P");
  } else if (hasI && hasR) {
    givenParameters.push("I", "R");
    V = I * R;
    P = I * I * R;
    formulasUsed.push("V = I × R", "P = I² × R");
  } else if (hasI && hasP) {
    if (I === 0) throw new Error("Current (I) cannot be 0 when computing V and R from P.");
    givenParameters.push("I", "P");
    V = P / I;
    R = P / (I * I);
    formulasUsed.push("V = P / I", "R = P / I²");
  } else if (hasR && hasP) {
    if (R === 0) throw new Error("Resistance (R) cannot be 0 when computing current from P.");
    givenParameters.push("R", "P");
    V = Math.sqrt(P * R);
    I = Math.sqrt(P / R);
    formulasUsed.push("V = √(P × R)", "I = √(P / R)");
  }

  return {
    voltage: Number(V.toPrecision(6)),
    current: Number(I.toPrecision(6)),
    resistance: Number(R.toPrecision(6)),
    power: Number(P.toPrecision(6)),
    givenParameters,
    formulasUsed,
  };
}
