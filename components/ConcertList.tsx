import {
  Concert,
  COST_CATEGORIES,
  calcCostPerHour,
  calcFunPerHundred,
  calcTotalCost,
  formatDate,
  formatMoney,
  formatNumber,
  toNumber,
} from "@/lib/metrics";
import { EmptyState } from "@/components/EmptyState";
import { Star } from "lucide-react";

export function ConcertList({ concerts }: { concerts: Concert[] }) {
  if (concerts.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid gap-4">
      {concerts.map((concert) => {
        const total = calcTotalCost(concert);
        const costPerHour = calcCostPerHour(total, concert.hours_at_event);
        const funPer100 = calcFunPerHundred(concert.fun_rating, total);
        const mainCosts = COST_CATEGORIES.map((c) => ({
          ...c,
          amount: toNumber(concert[c.key]),
        })).filter((c) => c.amount > 0);

        return (
          <article
            key={concert.id}
            className="card bg-base-100 shadow-md border border-base-content/5"
          >
            <div className="card-body gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="card-title text-xl">{concert.concert_name}</h2>
                  <p className="text-base-content/70">{concert.artist}</p>
                  {concert.opening_acts && (
                    <p className="text-sm text-base-content/60 mt-1">
                      Opening: {concert.opening_acts}
                    </p>
                  )}
                  <p className="text-sm text-base-content/60 mt-1">
                    {concert.venue} · {concert.city}, {concert.state}
                  </p>
                  <p className="text-sm text-base-content/60">
                    {formatDate(concert.concert_date)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="badge badge-primary badge-lg gap-1">
                    {formatMoney(total)}
                  </div>
                  <div className="badge badge-secondary badge-lg gap-1">
                    <Star className="w-3.5 h-3.5" />
                    {concert.fun_rating}/10
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-box bg-base-200 p-3">
                  <div className="text-xs opacity-60">Cost / hour</div>
                  <div className="font-semibold">
                    {costPerHour === null ? "—" : formatMoney(costPerHour)}
                  </div>
                </div>
                <div className="rounded-box bg-base-200 p-3">
                  <div className="text-xs opacity-60">Fun Points / $100</div>
                  <div className="font-semibold">
                    {funPer100 === null ? "—" : formatNumber(funPer100, 2)}
                  </div>
                </div>
                <div className="rounded-box bg-base-200 p-3">
                  <div className="text-xs opacity-60">Distance</div>
                  <div className="font-semibold">
                    {formatNumber(toNumber(concert.distance_from_home), 1)} mi
                  </div>
                </div>
                <div className="rounded-box bg-base-200 p-3">
                  <div className="text-xs opacity-60">Hours</div>
                  <div className="font-semibold">
                    {formatNumber(toNumber(concert.hours_at_event), 1)}
                  </div>
                </div>
              </div>

              {mainCosts.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium mb-2">Main cost categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {mainCosts.map((c) => (
                      <span key={c.key} className="badge badge-outline gap-1">
                        {c.label}: {formatMoney(c.amount)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {concert.favorite_song_live && (
                <div className="rounded-box bg-base-200/70 p-3 text-sm">
                  <span className="font-medium">Favorite song live: </span>
                  {concert.favorite_song_live}
                </div>
              )}

              {concert.notes && (
                <div className="rounded-box bg-base-200/70 p-3 text-sm">
                  <span className="font-medium">Notes: </span>
                  {concert.notes}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
