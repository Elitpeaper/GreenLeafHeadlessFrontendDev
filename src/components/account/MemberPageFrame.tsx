import { Suspense, type ReactNode } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { ListingHero } from "@/components/listing/ListingHero";
import { stockPhoto } from "@/components/listing/stock";
import { t } from "@/lib/ui-text";

/** Server frame of every /hesap/* page: breadcrumb, forest hero band, member copy provider, Suspense for client islands. */
export function MemberPageFrame({ path, title, lead, children }: { path: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/hesap", label: t("account.title") }, { href: path, label: title }]} />
      <ListingHero className="mt-3" photo={stockPhoto("lifestyle.window-plant")} title={title} lead={lead} />
      <MemberText scope="member">
        <Suspense fallback={<div className="mt-8"><Skeleton className="h-96" /></div>}>{children}</Suspense>
      </MemberText>
    </div>
  );
}
