import { CheckPorutham, GenerateHoroscope, SavePDFDialog } from "../../bindings/jyotishdesk/astroservice.js";
import { SearchCities } from "../../bindings/jyotishdesk/geoservice.js";
import {
  BirthInput as WailsBirthInput,
  PoruthamInput as WailsPoruthamInput,
} from "../../bindings/jyotishdesk/internal/astro/models.js";
import type { BirthInput, City, HoroscopeResult, PoruthamInput, PoruthamResult } from "../types/astro";

export async function searchCities(query: string, limit = 10): Promise<City[]> {
  const res = await SearchCities(query, limit);
  return (res as unknown as City[]) ?? [];
}

export async function generateHoroscope(req: BirthInput): Promise<HoroscopeResult> {
  const payload = WailsBirthInput.createFrom(req);
  const res = await GenerateHoroscope(payload);
  return res as unknown as HoroscopeResult;
}

export async function checkPorutham(req: PoruthamInput): Promise<PoruthamResult> {
  const payload = WailsPoruthamInput.createFrom(req);
  const res = await CheckPorutham(payload);
  return res as unknown as PoruthamResult;
}

export async function savePDFDialog(defaultFilename = "horoscope.pdf"): Promise<string> {
  const res = await SavePDFDialog(defaultFilename);
  return res ?? "";
}
