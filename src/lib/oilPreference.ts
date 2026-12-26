import { kv } from './kv';
import { isOilLevel, setDefaultOil } from './indianFood';
import type { OilLevel } from '../data/indianDishes';

const key = 'macrosnap.householdOil';
let revision = 0;
export async function loadHouseholdOil() {
  const rev = revision;
  const value = await kv.get(key).catch(() => null);
  if (revision === rev && isOilLevel(value)) setDefaultOil(value);
}
export async function saveHouseholdOil(value: OilLevel) {
  ++revision;
  await kv.set(key, value);
  if (await kv.get(key) !== value) throw new Error('Oil preference could not be saved');
  setDefaultOil(value);
}
