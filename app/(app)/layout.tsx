import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  try {
    const supabase = await createClient();
    const sessionPromise = supabase.auth.getSession();
    const timedOut = new Promise<Awaited<typeof sessionPromise>>((resolve) =>
      setTimeout(
        () => resolve({ data: { session: null }, error: null }),
        4000
      )
    );
    const {
      data: { session },
    } = await Promise.race([sessionPromise, timedOut]);

    if (!session?.user) {
      redirect("/login");
    }

    return (
      <AppShell email={session.user.email ?? "Signed in"}>{children}</AppShell>
    );
  } catch {
    redirect("/login");
  }
}
