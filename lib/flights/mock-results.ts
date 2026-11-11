export type FlightResult = {
  id: string;
  airline: string;
  airlineCode: string;
  departTime: string;
  arriveTime: string;
  arriveNextDay?: boolean;
  duration: string;
  durationMinutes: number;
  stops: number;
  stopLabel: string;
  airports: string;
  connectingAirport?: string;
  bags: "basic" | "carry_on" | "checked";
  emissionsKg: number;
  emissionsNote: string;
  emissionsDelta?: "good" | "bad";
  price: number;
  tripLabel: string;
};

export const MOCK_TOP_FLIGHTS: FlightResult[] = [
  {
    id: "1",
    airline: "Aer Lingus",
    airlineCode: "EI",
    departTime: "6:50 PM",
    arriveTime: "9:15 AM",
    arriveNextDay: true,
    duration: "9 hr 25 min",
    durationMinutes: 565,
    stops: 1,
    stopLabel: "1 stop",
    airports: "JFK–DUB–LHR",
    connectingAirport: "DUB",
    bags: "carry_on",
    emissionsKg: 429,
    emissionsNote: "Avg emissions",
    price: 830,
    tripLabel: "round trip",
  },
  {
    id: "2",
    airline: "American",
    airlineCode: "AA",
    departTime: "6:25 PM",
    arriveTime: "6:20 AM",
    arriveNextDay: true,
    duration: "6 hr 55 min",
    durationMinutes: 415,
    stops: 0,
    stopLabel: "Nonstop",
    airports: "JFK–LHR",
    bags: "checked",
    emissionsKg: 421,
    emissionsNote: "Avg emissions",
    price: 904,
    tripLabel: "round trip",
  },
  {
    id: "3",
    airline: "British Airways",
    airlineCode: "BA",
    departTime: "9:50 PM",
    arriveTime: "9:45 AM",
    arriveNextDay: true,
    duration: "6 hr 55 min",
    durationMinutes: 415,
    stops: 0,
    stopLabel: "Nonstop",
    airports: "JFK–LHR",
    bags: "checked",
    emissionsKg: 310,
    emissionsNote: "-29% emissions",
    emissionsDelta: "good",
    price: 941,
    tripLabel: "round trip",
  },
];

export const MOCK_OTHER_FLIGHTS: FlightResult[] = [
  {
    id: "4",
    airline: "LEVEL",
    airlineCode: "LV",
    departTime: "11:45 PM",
    arriveTime: "9:10 AM",
    arriveNextDay: true,
    duration: "28 hr 25 min",
    durationMinutes: 1705,
    stops: 1,
    stopLabel: "1 stop",
    airports: "JFK–BCN–LHR",
    connectingAirport: "BCN",
    bags: "basic",
    emissionsKg: 512,
    emissionsNote: "+18% emissions",
    emissionsDelta: "bad",
    price: 778,
    tripLabel: "round trip",
  },
  {
    id: "5",
    airline: "ITA",
    airlineCode: "AZ",
    departTime: "4:40 PM",
    arriveTime: "9:40 AM",
    arriveNextDay: true,
    duration: "12 hr",
    durationMinutes: 720,
    stops: 1,
    stopLabel: "1 stop",
    airports: "JFK–FCO–LHR",
    connectingAirport: "FCO",
    bags: "carry_on",
    emissionsKg: 584,
    emissionsNote: "+34% emissions",
    emissionsDelta: "bad",
    price: 812,
    tripLabel: "round trip",
  },
  {
    id: "6",
    airline: "Aer Lingus",
    airlineCode: "EI",
    departTime: "5:00 PM",
    arriveTime: "8:05 AM",
    arriveNextDay: true,
    duration: "10 hr 5 min",
    durationMinutes: 605,
    stops: 1,
    stopLabel: "1 stop",
    airports: "JFK–DUB–LHR",
    connectingAirport: "DUB",
    bags: "carry_on",
    emissionsKg: 392,
    emissionsNote: "-10% emissions",
    emissionsDelta: "good",
    price: 828,
    tripLabel: "round trip",
  },
  {
    id: "7",
    airline: "American",
    airlineCode: "AA",
    departTime: "10:10 AM",
    arriveTime: "10:10 PM",
    duration: "7 hr",
    durationMinutes: 420,
    stops: 0,
    stopLabel: "Nonstop",
    airports: "JFK–LHR",
    bags: "checked",
    emissionsKg: 405,
    emissionsNote: "-7% emissions",
    emissionsDelta: "good",
    price: 904,
    tripLabel: "round trip",
  },
  {
    id: "8",
    airline: "British Airways",
    airlineCode: "BA",
    departTime: "8:05 AM",
    arriveTime: "8:00 PM",
    duration: "6 hr 55 min",
    durationMinutes: 415,
    stops: 0,
    stopLabel: "Nonstop",
    airports: "JFK–LHR",
    bags: "checked",
    emissionsKg: 442,
    emissionsNote: "Avg emissions",
    price: 941,
    tripLabel: "round trip",
  },
];

export const ALL_MOCK_FLIGHTS = [...MOCK_TOP_FLIGHTS, ...MOCK_OTHER_FLIGHTS];

export type DepartPeriod = "morning" | "afternoon" | "evening" | "night";

export function getDepartPeriod(departTime: string): DepartPeriod {
  const match = departTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return "afternoon";
  let hour = Number(match[1]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hour !== 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

export const BAG_LABELS: Record<FlightResult["bags"], string> = {
  basic: "Personal item only",
  carry_on: "Carry-on included",
  checked: "Checked bag included",
};
