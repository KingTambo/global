import { PRIVATE_TERMINALS } from "@/lib/private-terminals";

export type SemiPrivateCarrier = "JSX" | "Aero" | "Tradewind" | "Blade" | "Surf Air";

export interface MockFlightOffer {
  id: string;
  originCode: string;
  originCity: string;
  destinationCode: string;
  destinationCity: string;
  carrier: SemiPrivateCarrier;
  aircraft: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  checkInCutoff: string;
  price: number;
  seatsLeft: number;
}

type OfferSeed = {
  carrier: SemiPrivateCarrier;
  aircraft: string;
  departHour: number;
  durationMins: number;
  basePrice: number;
  seatsLeft: number;
};

const OFFER_SEEDS: OfferSeed[] = [
  {
    carrier: "JSX",
    aircraft: "Embraer ERJ-145",
    departHour: 7,
    durationMins: 95,
    basePrice: 219,
    seatsLeft: 6,
  },
  {
    carrier: "Aero",
    aircraft: "Embraer Phenom 300",
    departHour: 9,
    durationMins: 110,
    basePrice: 485,
    seatsLeft: 4,
  },
  {
    carrier: "Tradewind",
    aircraft: "Pilatus PC-12",
    departHour: 11,
    durationMins: 130,
    basePrice: 395,
    seatsLeft: 3,
  },
  {
    carrier: "Blade",
    aircraft: "Leonardo AW139",
    departHour: 14,
    durationMins: 85,
    basePrice: 450,
    seatsLeft: 5,
  },
  {
    carrier: "Surf Air",
    aircraft: "Pilatus PC-12",
    departHour: 16,
    durationMins: 120,
    basePrice: 365,
    seatsLeft: 4,
  },
  {
    carrier: "JSX",
    aircraft: "Embraer ERJ-145",
    departHour: 18,
    durationMins: 100,
    basePrice: 189,
    seatsLeft: 8,
  },
];

function terminalMeta(code: string) {
  const match = PRIVATE_TERMINALS.find((t) => t.code === code);
  return {
    code,
    city: match?.city ?? code,
  };
}

function formatClock(totalMinutes: number) {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function formatDuration(mins: number) {
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function hashSeed(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Query-aware mock by-the-seat offers for the search results page. */
export function generateMockFlights({
  from,
  to,
  date,
  passengers,
}: {
  from: string;
  to: string;
  date: string;
  passengers: number;
}): MockFlightOffer[] {
  if (!from || !to || !date) return [];

  const origin = terminalMeta(from);
  const destination = terminalMeta(to);
  const seed = hashSeed(`${from}-${to}-${date}`);
  const pax = Math.min(Math.max(passengers || 1, 1), 6);

  return OFFER_SEEDS.map((offer, index) => {
    const jitter = ((seed + index * 17) % 7) - 3;
    const price = Math.max(149, offer.basePrice + jitter * 15 + (pax - 1) * 8);
    const departMins = offer.departHour * 60 + ((seed + index * 11) % 40);
    const arriveMins = departMins + offer.durationMins;
    const seatsLeft = Math.max(1, offer.seatsLeft - (pax - 1));

    return {
      id: `${from}-${to}-${date}-${offer.carrier}-${index}`,
      originCode: origin.code,
      originCity: origin.city,
      destinationCode: destination.code,
      destinationCity: destination.city,
      carrier: offer.carrier,
      aircraft: offer.aircraft,
      departTime: formatClock(departMins),
      arriveTime: formatClock(arriveMins),
      duration: formatDuration(offer.durationMins),
      checkInCutoff: "20-Min Check-in Cutoff",
      price,
      seatsLeft,
    };
  }).sort((a, b) => a.price - b.price);
}
