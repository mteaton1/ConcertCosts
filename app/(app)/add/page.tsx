import { ConcertForm } from "@/components/ConcertForm";

export default function AddConcertPage() {
  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold">Add Concert</h2>
        <p className="text-base-content/70 text-sm">
          Log a show you attended — costs, vibes, and all.
        </p>
      </div>
      <ConcertForm />
    </div>
  );
}
