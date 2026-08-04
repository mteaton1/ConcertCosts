"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "@/components/ThemeSelector";
import { LayoutDashboard, PlusCircle, ListMusic, LogOut, Music2 } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/add", label: "Add Concert", icon: PlusCircle },
  { href: "/concerts", label: "My Concerts", icon: ListMusic },
];

export function AppShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-base-200">
      <header className="bg-base-100 border-b border-base-content/10 sticky top-0 z-30">
        <div className="navbar max-w-6xl mx-auto px-4 gap-2 flex-wrap min-h-0 py-3">
          <div className="flex-1 min-w-[12rem]">
            <div className="flex items-start gap-3">
              <div className="mt-1 hidden sm:flex items-center justify-center w-10 h-10 rounded-lg bg-primary/15 text-primary">
                <Music2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold leading-tight">
                  Concert Cost Tracker
                </h1>
                <p className="text-xs sm:text-sm text-base-content/60">
                  See where your money goes — and which shows were worth it.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <span className="badge badge-ghost badge-sm max-w-[12rem] truncate">
              {email}
            </span>
            <ThemeSelector />
            <button type="button" className="btn btn-ghost btn-sm gap-1" onClick={logout}>
              <LogOut className="w-4 h-4" />
              Log out
            </button>
          </div>
        </div>

        <nav className="max-w-6xl mx-auto px-4 pb-3">
          <div role="tablist" className="tabs tabs-boxed bg-base-200 w-full sm:w-fit flex flex-wrap">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  role="tab"
                  className={`tab gap-2 ${active ? "tab-active" : ""}`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
