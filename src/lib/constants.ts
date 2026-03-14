export const ORDER_STATUSES = [
  "received",
  "in_progress",
  "strung",
  "ready_for_pickup",
  "picked_up",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  received: "Received",
  in_progress: "In Progress",
  strung: "Strung",
  ready_for_pickup: "Ready for Pickup",
  picked_up: "Picked Up",
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  received: "bg-gray-100 text-gray-700",
  in_progress: "bg-blue-100 text-blue-700",
  strung: "bg-yellow-100 text-yellow-700",
  ready_for_pickup: "bg-green-100 text-green-700",
  picked_up: "bg-gray-100 text-gray-500",
};

export const RACKET_BRANDS = [
  "Wilson",
  "Babolat",
  "Head",
  "Yonex",
  "Prince",
  "Tecnifibre",
  "Dunlop",
  "Other",
] as const;

export const STRING_BRANDS = [
  "Luxilon",
  "Babolat",
  "Wilson",
  "Head",
  "Yonex",
  "Tecnifibre",
  "Solinco",
  "Volkl",
  "Gamma",
  "Other",
] as const;

export const STRING_GAUGES = [
  "15",
  "15L",
  "16",
  "16L",
  "17",
  "17L",
  "18",
] as const;

export const TENSION_MIN = 40;
export const TENSION_MAX = 70;
