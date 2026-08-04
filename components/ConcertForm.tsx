"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { calcTotalCost, formatMoney } from "@/lib/metrics";

const emptyForm = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "0",
  hours_at_event: "3",
  ticket_cost: "0",
  ticket_fees: "0",
  parking_cost: "0",
  food_drink_cost: "0",
  merchandise_cost: "0",
  lodging_cost: "0",
  travel_cost: "0",
  other_cost: "0",
  fun_rating: "7",
  opening_acts: "",
  favorite_song_live: "",
  notes: "",
};

function Field({
  label,
  helper,
  children,
}: {
  label: string;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="form-control w-full">
      <div className="label py-1">
        <span className="label-text font-medium">{label}</span>
      </div>
      {children}
      {helper && (
        <div className="label py-1">
          <span className="label-text-alt text-base-content/60">{helper}</span>
        </div>
      )}
    </label>
  );
}

export function ConcertForm() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const total = useMemo(
    () =>
      calcTotalCost({
        ticket_cost: Number(form.ticket_cost) || 0,
        ticket_fees: Number(form.ticket_fees) || 0,
        parking_cost: Number(form.parking_cost) || 0,
        food_drink_cost: Number(form.food_drink_cost) || 0,
        merchandise_cost: Number(form.merchandise_cost) || 0,
        lodging_cost: Number(form.lodging_cost) || 0,
        travel_cost: Number(form.travel_cost) || 0,
        other_cost: Number(form.other_cost) || 0,
      }),
    [form]
  );

  function update(key: keyof typeof emptyForm, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setError("You need to be logged in to save a concert.");
      setLoading(false);
      return;
    }

    const payload = {
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: Number(form.distance_from_home) || 0,
      hours_at_event: Number(form.hours_at_event) || 0,
      ticket_cost: Number(form.ticket_cost) || 0,
      ticket_fees: Number(form.ticket_fees) || 0,
      parking_cost: Number(form.parking_cost) || 0,
      food_drink_cost: Number(form.food_drink_cost) || 0,
      merchandise_cost: Number(form.merchandise_cost) || 0,
      lodging_cost: Number(form.lodging_cost) || 0,
      travel_cost: Number(form.travel_cost) || 0,
      other_cost: Number(form.other_cost) || 0,
      fun_rating: Math.min(10, Math.max(1, Number(form.fun_rating) || 1)),
      opening_acts: form.opening_acts.trim() || null,
      favorite_song_live: form.favorite_song_live.trim() || null,
      notes: form.notes.trim() || null,
    };

    const { error: insertError } = await supabase.from("concerts").insert(payload);

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setSuccess(`Saved “${payload.concert_name}”! Total cost: ${formatMoney(total)}.`);
    setForm(emptyForm);
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Concert details</h2>
          <p className="text-sm text-base-content/60 -mt-1 mb-2">
            Who you saw, where, and how long you were there.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Concert name" helper="A nickname you’ll recognize later">
              <input
                className="input input-bordered w-full"
                required
                value={form.concert_name}
                onChange={(e) => update("concert_name", e.target.value)}
                placeholder="Summer Stadium Night"
              />
            </Field>
            <Field label="Artist or band">
              <input
                className="input input-bordered w-full"
                required
                value={form.artist}
                onChange={(e) => update("artist", e.target.value)}
                placeholder="The Band Name"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                label="Opening act(s)"
                helper="Optional — list openers, separated by commas if there’s more than one"
              >
                <input
                  className="input input-bordered w-full"
                  value={form.opening_acts}
                  onChange={(e) => update("opening_acts", e.target.value)}
                  placeholder="Opener One, Opener Two"
                />
              </Field>
            </div>
            <Field label="Venue">
              <input
                className="input input-bordered w-full"
                required
                value={form.venue}
                onChange={(e) => update("venue", e.target.value)}
                placeholder="Arena / Club"
              />
            </Field>
            <Field label="City">
              <input
                className="input input-bordered w-full"
                required
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
              />
            </Field>
            <Field label="State">
              <input
                className="input input-bordered w-full"
                required
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                placeholder="TX"
              />
            </Field>
            <Field label="Concert date">
              <input
                type="date"
                className="input input-bordered w-full"
                required
                value={form.concert_date}
                onChange={(e) => update("concert_date", e.target.value)}
              />
            </Field>
            <Field label="Distance from home (miles)">
              <input
                type="number"
                min="0"
                step="0.1"
                className="input input-bordered w-full"
                value={form.distance_from_home}
                onChange={(e) => update("distance_from_home", e.target.value)}
              />
            </Field>
            <Field label="Hours at the event" helper="Used for cost-per-hour">
              <input
                type="number"
                min="0"
                step="0.1"
                className="input input-bordered w-full"
                required
                value={form.hours_at_event}
                onChange={(e) => update("hours_at_event", e.target.value)}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Notes" helper="Optional — friends you went with, vibes, memorable moments…">
                <textarea
                  className="textarea textarea-bordered w-full min-h-24"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </Field>
            </div>
          </div>
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Favorite song live</h2>
          <p className="text-sm text-base-content/60 -mt-1 mb-2">
            What song hit the hardest that night? Optional, but great for remembering the show.
          </p>
          <Field label="Favorite song from the live set">
            <input
              className="input input-bordered w-full"
              value={form.favorite_song_live}
              onChange={(e) => update("favorite_song_live", e.target.value)}
              placeholder="e.g. Encore — Song Title"
            />
          </Field>
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="card-title text-lg">Costs</h2>
              <p className="text-sm text-base-content/60">
                Enter what you spent. Leave zeros if something didn’t apply.
              </p>
            </div>
            <div className="stat bg-primary/10 rounded-box px-4 py-2">
              <div className="stat-title text-xs">Total cost</div>
              <div className="stat-value text-2xl text-primary">{formatMoney(total)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            {(
              [
                ["ticket_cost", "Ticket cost"],
                ["ticket_fees", "Ticket fees"],
                ["parking_cost", "Parking cost"],
                ["food_drink_cost", "Food and drink cost"],
                ["merchandise_cost", "Merchandise cost"],
                ["lodging_cost", "Hotel or lodging cost"],
                ["travel_cost", "Travel or gas cost"],
                ["other_cost", "Other cost"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                <label className="input input-bordered flex items-center gap-2">
                  <span className="opacity-60">$</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="grow"
                    value={form[key]}
                    onChange={(e) => update(key, e.target.value)}
                  />
                </label>
              </Field>
            ))}
          </div>
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body gap-4">
          <h2 className="card-title text-lg">Fun rating</h2>
          <p className="text-sm text-base-content/60 -mt-2">
            How much fun was this show? 1 is terrible, 10 is the best time ever.
          </p>
          <div className="flex justify-between text-xs sm:text-sm font-medium">
            <span>1 — Terrible Time</span>
            <span className="text-primary text-lg">{form.fun_rating}</span>
            <span>10 — Best Time Ever</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            className="range range-primary"
            value={form.fun_rating}
            onChange={(e) => update("fun_rating", e.target.value)}
          />
          <div className="flex justify-between px-1 text-xs opacity-60">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-lg w-full sm:w-auto" disabled={loading}>
        {loading ? <span className="loading loading-spinner" /> : "Save concert"}
      </button>
    </form>
  );
}
