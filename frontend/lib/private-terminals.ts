export interface PrivateTerminal {
  code: string;
  label: string;
  city: string;
}

/** Private terminal / FBO options for semi-private scheduled search. */
export const PRIVATE_TERMINALS: PrivateTerminal[] = [
  { code: "VNY", label: "Van Nuys (VNY)", city: "Van Nuys" },
  { code: "TEB", label: "Teterboro (TEB)", city: "Teterboro" },
  { code: "HPN", label: "Westchester (HPN)", city: "White Plains" },
  { code: "DAL", label: "Dallas Love Field (DAL)", city: "Dallas" },
  { code: "OPF", label: "Miami Opa-locka (OPF)", city: "Miami" },
  { code: "ASE", label: "Aspen (ASE)", city: "Aspen" },
  { code: "CSL", label: "Cabo San Lucas (CSL)", city: "Cabo San Lucas" },
  { code: "LBG", label: "Paris Le Bourget (LBG)", city: "Paris" },
  { code: "GVA", label: "Geneva (GVA)", city: "Geneva" },
];

export const CARRIER_FILTERS = [
  "All Carriers",
  "JSX",
  "Aero",
  "Tradewind",
  "Blade",
] as const;

export type CarrierFilter = (typeof CARRIER_FILTERS)[number];
