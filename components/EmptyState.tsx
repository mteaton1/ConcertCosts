import Link from "next/link";
import { Music } from "lucide-react";

export function EmptyState({
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  showAddLink = true,
}: {
  message?: string;
  showAddLink?: boolean;
}) {
  return (
    <div className="card bg-base-100 shadow-md border border-dashed border-base-content/20">
      <div className="card-body items-center text-center py-12 gap-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center">
          <Music className="w-7 h-7" />
        </div>
        <p className="text-base-content/80 max-w-md">{message}</p>
        {showAddLink && (
          <Link href="/add" className="btn btn-primary">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
