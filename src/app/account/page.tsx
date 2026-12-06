import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Account | ResetOClock",
  description: "Sign in to sync your lineup and streaks across devices.",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main className="browse">
        <h1>Account</h1>
        <AccountView />
      </main>
      <SiteFooter />
    </>
  );
}
