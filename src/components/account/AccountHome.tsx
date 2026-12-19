"use client";

import { AccountView, type AccountCopy } from "@/components/account/AccountView";
import { Dashboard } from "@/components/account/Dashboard";
import { MemberShell } from "@/components/account/MemberShell";
import { Skeleton } from "@/components/account/ui";
import { ACCOUNT_ENABLED } from "@/config/features";
import { useSession } from "@/lib/account/hooks";

/** /hesap: guest -> the device view (cart, favourites; K-310) with sign-in / sign-up; member -> the account dashboard. */
export function AccountHome({ copy, memberLoginUrl }: { copy: AccountCopy; memberLoginUrl: string | null }) {
  const { status } = useSession();
  if (!ACCOUNT_ENABLED || status === "guest") return <AccountView copy={copy} memberLoginUrl={memberLoginUrl} />;
  if (status === "unknown") return <div className="mt-8"><Skeleton className="h-96" /></div>;
  return <MemberShell current="genel" returnTo="/hesap">{(session) => <Dashboard session={session} />}</MemberShell>;
}
