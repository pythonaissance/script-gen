import type { CefrLevel, DomainKey, FunctionKey } from "./types.js";

const LEVEL_ORDER: CefrLevel[] = ["A1", "A2", "B1", "B2"];

export function levelAtLeast(have: CefrLevel, need: CefrLevel): boolean {
  return LEVEL_ORDER.indexOf(have) >= LEVEL_ORDER.indexOf(need);
}

export const DOMAIN_MIN_LEVEL: Record<DomainKey, CefrLevel> = {
  supermarket: "A1",
  restaurant: "A1",
  pharmacy: "A1",
  public_transport: "A1",
  small_talk: "A1",
  neighborhood: "A1",
  train_station: "A2",
  airport: "A2",
  post_office: "A2",
  hairdresser: "A2",
  gym: "A2",
  bank: "A2",
  phone_call: "A2",
  doctor: "A2",
  apartment: "B1",
  work: "B1",
  school: "B1",
  emergency: "B1",
  immigration_office: "B2",
  custom: "A1",
};

export const DOMAIN_LABELS: Record<DomainKey, string> = {
  supermarket: "supermarket",
  restaurant: "restaurant",
  pharmacy: "pharmacy",
  public_transport: "public transport",
  small_talk: "small talk",
  neighborhood: "neighborhood",
  train_station: "train station",
  airport: "airport",
  post_office: "post office",
  hairdresser: "hairdresser",
  gym: "gym",
  bank: "bank",
  phone_call: "phone call",
  doctor: "doctor's office",
  apartment: "apartment",
  work: "workplace",
  school: "school",
  emergency: "emergency",
  immigration_office: "immigration office",
  custom: "custom",
};

export const FUNCTION_MIN_LEVEL: Record<FunctionKey, CefrLevel> = {
  buying: "A1",
  asking_price: "A1",
  paying_card: "A1",
  ordering_food: "A1",
  giving_personal_info: "A1",
  small_talk: "A1",
  greeting: "A1",
  introducing_self: "A1",
  thanking: "A1",
  asking_location: "A1",
  telling_time: "A1",
  requesting_item: "A1",
  expressing_preference: "A1",
  saying_numbers: "A1",
  asking_for_help: "A2",
  asking_to_repeat: "A2",
  finding_item: "A2",
  confirming_info: "A2",
  directions: "A2",
  making_appointment: "A2",
  saying_missing: "A2",
  apologizing: "A2",
  explaining_problem: "B1",
  comparing_options: "B1",
  refusing_politely: "B1",
  complaining: "B1",
  reporting_lost: "B1",
  custom: "A1",
};

export const FUNCTION_LABELS: Record<FunctionKey, string> = {
  buying: "buying something",
  asking_price: "asking about price",
  paying_card: "paying by card",
  ordering_food: "ordering food",
  giving_personal_info: "giving personal information",
  small_talk: "small talk",
  greeting: "greeting and saying goodbye",
  introducing_self: "introducing yourself",
  thanking: "thanking and responding to thanks",
  asking_location: "asking where something is",
  telling_time: "asking and telling the time",
  requesting_item: "asking for something you want",
  expressing_preference: "saying what you like or want",
  saying_numbers: "saying numbers and quantities",
  asking_for_help: "asking for help",
  asking_to_repeat: "asking someone to repeat",
  finding_item: "finding an item",
  confirming_info: "confirming information",
  directions: "asking for directions",
  making_appointment: "making an appointment",
  saying_missing: "saying something is missing",
  apologizing: "apologizing",
  explaining_problem: "explaining a problem",
  comparing_options: "comparing options",
  refusing_politely: "refusing politely",
  complaining: "complaining",
  reporting_lost: "reporting something lost",
  custom: "custom",
};

export function domainsForLevel(level: CefrLevel): DomainKey[] {
  return (Object.keys(DOMAIN_MIN_LEVEL) as DomainKey[]).filter((d) =>
    levelAtLeast(level, DOMAIN_MIN_LEVEL[d]),
  );
}

export function functionsForLevel(level: CefrLevel): FunctionKey[] {
  return (Object.keys(FUNCTION_MIN_LEVEL) as FunctionKey[]).filter((f) =>
    levelAtLeast(level, FUNCTION_MIN_LEVEL[f]),
  );
}

export class LevelCompatibilityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LevelCompatibilityError";
  }
}

export function assertLevelCompatibility(
  level: CefrLevel,
  domain: DomainKey,
  functions: FunctionKey[],
): void {
  const dMin = DOMAIN_MIN_LEVEL[domain];
  if (!levelAtLeast(level, dMin)) {
    throw new LevelCompatibilityError(
      `Domain "${domain}" requires minimum CEFR ${dMin}, got ${level}.`,
    );
  }
  for (const fn of functions) {
    const fMin = FUNCTION_MIN_LEVEL[fn];
    if (!levelAtLeast(level, fMin)) {
      throw new LevelCompatibilityError(
        `Function "${fn}" requires minimum CEFR ${fMin}, got ${level}.`,
      );
    }
  }
}

export function resolveDomainLabel(
  domain: DomainKey,
  override: string | undefined,
): string {
  if (domain === "custom") return override ?? "custom situation";
  return override ?? DOMAIN_LABELS[domain];
}

export function resolveFunctionLabels(
  functions: FunctionKey[],
  overrides: string[] | undefined,
): string[] {
  if (overrides && overrides.length === functions.length) return overrides;
  return functions.map((f, i) => {
    if (f === "custom") return overrides?.[i] ?? "custom function";
    return overrides?.[i] ?? FUNCTION_LABELS[f];
  });
}
