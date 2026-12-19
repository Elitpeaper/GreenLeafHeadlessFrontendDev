"use client";

/**
 * Frame of the signed-in area (/hesap/*): guest -> /giris?donus=…, unknown -> skeleton of the same height (no CLS),
 * member -> section nav (sticky list on desktop, chip row on phones) + the page body. K-370 §5.2.
 */
import { useRouter } from "next/navigation";
import Link from "@/lib/i18n/Link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/account/Avatar";
import { btnGhost, Skeleton } from "@/components/account/ui";
import { Heart, LogOut, MapPin, MessageSquare, Package, ShieldCheck, Tag, User } from "@/components/ui/lucide";
import { CAMPAIGNS_ENABLED, FORUM_ENABLED } from "@/config/features";
import { account } from "@/lib/account";
import { useRequireMember } from "@/lib/account/hooks";
import { useT } from "@/lib/ui-text/client";
import type { Session } from "@/lib/account/types";

const SECTIONS = [
  { id: "genel", href: "/hesap", icon: User, on: true },
  { id: "profil", href: "/hesap/profil", icon: User, on: true },
  { id: "adresler", href: "/hesap/adresler", icon: MapPin, on: true },
  { id: "siparisler", href: "/hesap/siparisler", icon: Package, on: true },
  { id: "favoriler", href: "/hesap/favoriler", icon: Heart, on: true },
  { id: "kampanyalar", href: "/hesap/kampanyalar", icon: Tag, on: CAMPAIGNS_ENABLED },
  { id: "forum", href: "/hesap/forum", icon: MessageSquare, on: FORUM_ENABLED },
  { id: "verilerim", href: "/hesap/verilerim", icon: ShieldCheck, on: true },
] as const;

export type MemberSection = (typeof SECTIONS)[number]["id"];

export function MemberShell({ current, returnTo, children }: { current: MemberSection; returnTo: string; children: (session: Session) => ReactNode }) {
  const { t } = useT();
  const router = useRouter();
  const { status, session } = useRequireMember(returnTo);

  if (status !== "member" || !session) {
    return (
      <div className="mt-8" aria-live="polite">
        <span className="sr-only">{t("member.loading")}</span>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <nav aria-label={t("member.nav.label")} className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="mb-4 hidden items-center gap-3 lg:flex">
          <Avatar name={session.member.displayName} avatar={session.member.avatar} size={48} />
          <p className="min-w-0 truncate font-semibold text-ink">{session.member.displayName}</p>
        </div>
        <ul className="-mx-gutter flex gap-2 overflow-x-auto px-gutter pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:px-0">
          {SECTIONS.filter((s) => s.on).map(({ id, href, icon: Icon }) => (
            <li key={id} className="shrink-0">
              <Link
                href={href}
                aria-current={id === current ? "page" : undefined}
                className="flex min-h-11 items-center gap-3 rounded-pill bg-surface px-4 text-sm font-medium text-ink ring-1 ring-line transition-colors duration-250 hover:bg-green-50 hover:text-green-800 aria-[current=page]:bg-green-700 aria-[current=page]:text-white aria-[current=page]:ring-green-700 lg:rounded-md lg:bg-transparent lg:ring-0 lg:aria-[current=page]:bg-green-700"
              >
                <Icon size={18} aria-hidden="true" className={id === current ? "text-white" : "text-green-700"} />
                {t(`member.nav.${id}`)}
              </Link>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={async () => {
            await account.signOut();
            router.replace("/");
          }}
          className={`${btnGhost} mt-4 hidden w-full lg:inline-flex`}
        >
          <LogOut size={18} />
          {t("member.signOut")}
        </button>
      </nav>
      <div className="flex min-w-0 flex-col gap-6">
        {children(session)}
        <button
          type="button"
          onClick={async () => {
            await account.signOut();
            router.replace("/");
          }}
          className={`${btnGhost} self-start lg:hidden`}
        >
          <LogOut size={18} />
          {t("member.signOut")}
        </button>
      </div>
    </div>
  );
}
