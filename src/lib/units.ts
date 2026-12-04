export type WeightUnit = 'kg' | 'lb';

/**
 * Height unit is tracked separately from weight. Plenty of people know their
 * height in feet and inches but their weight in kilograms, or the reverse.
 */
export type HeightUnit = 'cm' | 'ftin';

/** Everything is stored in kilograms; pounds exist only at the display edge. */
export const KG_PER_LB = 0.45359237;

export function kgToUnit(kg: number, unit: WeightUnit): number {
  return unit === 'lb' ? kg / KG_PER_LB : kg;
}

export function unitToKg(value: number, unit: WeightUnit): number {
  return unit === 'lb' ? value * KG_PER_LB : value;
}

/** Rounds to a sensible precision for the unit, avoiding 154.32399999 readouts. */
export function roundForUnit(value: number, unit: WeightUnit): number {
  return unit === 'lb' ? Math.round(value * 10) / 10 : Math.round(value * 10) / 10;
}

export function formatWeight(kg: number, unit: WeightUnit, decimals = 1): string {
  const value = kgToUnit(kg, unit);
  return `${value.toFixed(decimals)} ${unit}`;
}

/** Number only, for input fields where the unit is shown as a suffix. */
export function weightValue(kg: number, unit: WeightUnit, decimals = 1): string {
  return kgToUnit(kg, unit).toFixed(decimals);
}

/**
 * Increment for the +/- steppers when logging a lift. Gyms stock plates in
 * 2.5 kg or 5 lb pairs, so those are the natural jumps.
 */
export function barStep(unit: WeightUnit): number {
  return unit === 'lb' ? 5 : 2.5;
}

/** Slider granularity for bodyweight. */
export function bodyStep(unit: WeightUnit): number {
  return unit === 'lb' ? 1 : 0.5;
}

export const CM_PER_INCH = 2.54;

/** Height is stored in centimetres; feet and inches are a display form. */
export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = cm / CM_PER_INCH;
  const feet = Math.floor(totalInches / 12);
  // Round inches last so 71.99in reads as 6'0" rather than 5'12".
  let inches = Math.round(totalInches - feet * 12);
  if (inches === 12) return { feet: feet + 1, inches: 0 };
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * CM_PER_INCH;
}

export function formatHeight(cm: number, unit: WeightUnit): string {
  if (unit === 'kg') return `${Math.round(cm)} cm`;
  const { feet, inches } = cmToFtIn(cm);
  return `${feet}′ ${inches}″`;
}

export const UNIT_LABEL: Record<WeightUnit, string> = {
  kg: 'Kilograms (kg)',
  lb: 'Pounds (lb)',
};
