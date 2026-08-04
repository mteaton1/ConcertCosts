export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  opening_acts: string | null;
  favorite_song_live: string | null;
  notes: string | null;
  created_at: string;
};

export type ConcertCosts = Pick<
  Concert,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>;

export function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function calcTotalCost(concert: ConcertCosts): number {
  return (
    toNumber(concert.ticket_cost) +
    toNumber(concert.ticket_fees) +
    toNumber(concert.parking_cost) +
    toNumber(concert.food_drink_cost) +
    toNumber(concert.merchandise_cost) +
    toNumber(concert.lodging_cost) +
    toNumber(concert.travel_cost) +
    toNumber(concert.other_cost)
  );
}

export function calcCostPerHour(totalCost: number, hours: number): number | null {
  const h = toNumber(hours);
  if (h <= 0) return null;
  return totalCost / h;
}

/** Fun Points per $100 = (fun_rating / total_cost) * 100 */
export function calcFunPerHundred(funRating: number, totalCost: number): number | null {
  if (totalCost <= 0) return null;
  return (toNumber(funRating) / totalCost) * 100;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatDate(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const COST_CATEGORIES = [
  { key: "ticket_cost" as const, label: "Tickets" },
  { key: "ticket_fees" as const, label: "Fees" },
  { key: "parking_cost" as const, label: "Parking" },
  { key: "food_drink_cost" as const, label: "Food & Drink" },
  { key: "merchandise_cost" as const, label: "Merch" },
  { key: "lodging_cost" as const, label: "Lodging" },
  { key: "travel_cost" as const, label: "Travel/Gas" },
  { key: "other_cost" as const, label: "Other" },
];

export type DashboardStats = {
  totalConcerts: number;
  totalSpent: number;
  avgCost: number | null;
  avgFun: number | null;
  avgCostPerHour: number | null;
  bestValue: Concert | null;
  bestValueScore: number | null;
  mostExpensive: Concert | null;
  highestFun: Concert | null;
};

export function computeDashboardStats(concerts: Concert[]): DashboardStats {
  if (concerts.length === 0) {
    return {
      totalConcerts: 0,
      totalSpent: 0,
      avgCost: null,
      avgFun: null,
      avgCostPerHour: null,
      bestValue: null,
      bestValueScore: null,
      mostExpensive: null,
      highestFun: null,
    };
  }

  const totals = concerts.map((c) => ({
    concert: c,
    total: calcTotalCost(c),
    funPer100: calcFunPerHundred(c.fun_rating, calcTotalCost(c)),
    costPerHour: calcCostPerHour(calcTotalCost(c), c.hours_at_event),
  }));

  const totalSpent = totals.reduce((sum, t) => sum + t.total, 0);
  const avgFun =
    concerts.reduce((sum, c) => sum + toNumber(c.fun_rating), 0) / concerts.length;

  const withHours = totals.filter((t) => t.costPerHour !== null);
  const avgCostPerHour =
    withHours.length > 0
      ? withHours.reduce((sum, t) => sum + (t.costPerHour as number), 0) / withHours.length
      : null;

  const withValue = totals.filter((t) => t.funPer100 !== null);
  const bestValueEntry =
    withValue.length > 0
      ? withValue.reduce((best, t) =>
          (t.funPer100 as number) > (best.funPer100 as number) ? t : best
        )
      : null;

  const mostExpensive = totals.reduce((best, t) =>
    t.total > best.total ? t : best
  ).concert;

  const highestFun = concerts.reduce((best, c) =>
    toNumber(c.fun_rating) > toNumber(best.fun_rating) ? c : best
  );

  return {
    totalConcerts: concerts.length,
    totalSpent,
    avgCost: totalSpent / concerts.length,
    avgFun,
    avgCostPerHour,
    bestValue: bestValueEntry?.concert ?? null,
    bestValueScore: bestValueEntry?.funPer100 ?? null,
    mostExpensive,
    highestFun,
  };
}
