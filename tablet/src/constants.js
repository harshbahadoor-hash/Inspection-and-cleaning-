/** Shared constants — single source for keys and domain enums */
export const DB_KEY = "storeInspect.v1";
export const BAK_KEY = "storeInspect.v1.bak";
export const PHOTO_DB = "storeInspectPhotos";
export const BACKUP_FORMAT = "store-inspect-backup";
export const BACKUP_VERSION = 5;
export const IMPORT_MAX_BYTES = 25 * 1024 * 1024;
export const PHOTO_ZIP_BATCH = 15;
export const STORAGE_WARN_BYTES = 4 * 1024 * 1024;
export const SAVE_DEBOUNCE_MS = 300;
export const KPI_CACHE_TTL_MS = 5000;

export const MIDDAY_IDS = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11"];

export const SOURCE_PREFIX = {
  daily: "daily:",
  weekly: "weekly:",
  spec: "spec:",
  pest: "pest:",
  entry: "entry:",
  station: "station:",
  dead: "dead:",
  manual: "manual:",
  inv20: "inv20:",
  spot: "spot:",
  quiz: "quiz:",
};

export const SETTINGS_SECRET_KEYS = ["managerPin", "managerPinHash", "managerPinSalt", "pinEnabled"];

export const NOTE_CHIPS = [
  "Boxes in aisle",
  "Bales blocking",
  "Droppings found",
  "Chewed pack",
  "Expired food",
  "Wet carton",
  "Bad smell",
  "Oil leak",
  "Door gap",
  "Dust heavy",
  "Needs quarantine",
  "Needs deep clean",
];

export const STORE_ZONES = [
  "Food rack / fridge",
  "Pooja section",
  "Checkout / counter",
  "Aisle 1",
  "Aisle 2",
  "Aisle 3",
  "Stockroom",
  "Receiving / back door",
  "Toilet / drain",
  "Exterior / shutter",
  "Ceiling / roof void",
  "Other",
];
