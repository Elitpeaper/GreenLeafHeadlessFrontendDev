"use client";

/**
 * One client wrapper per /hesap/* section: MemberShell needs a render prop, which a server page cannot pass, so each
 * page renders one of these. Every section is guarded (guest -> /giris?donus=…, K-370 §5.2).
 */
import { AddressesPanel } from "@/components/account/AddressesPanel";
import { CampaignsPanel } from "@/components/account/CampaignsPanel";
import { DataPanel } from "@/components/account/DataPanel";
import { MemberShell } from "@/components/account/MemberShell";
import { OrdersPanel } from "@/components/account/OrdersPanel";
import { ProfilePanel } from "@/components/account/ProfilePanel";
import { MyForumPanel } from "@/components/forum/MyForumPanel";
import { FavoritesList } from "@/components/listing/FavoritesList";

export const ProfileSection = () => (
  <MemberShell current="profil" returnTo="/hesap/profil">
    {(s) => <ProfilePanel member={s.member} />}
  </MemberShell>
);
export const AddressesSection = () => (
  <MemberShell current="adresler" returnTo="/hesap/adresler">
    {() => <AddressesPanel />}
  </MemberShell>
);
export const OrdersSection = ({ detail = false }: { detail?: boolean }) => (
  <MemberShell current="siparisler" returnTo="/hesap/siparisler">
    {() => <OrdersPanel detail={detail} />}
  </MemberShell>
);
export const FavoritesSection = () => (
  <MemberShell current="favoriler" returnTo="/hesap/favoriler">
    {() => <FavoritesList />}
  </MemberShell>
);
export const CampaignsSection = () => (
  <MemberShell current="kampanyalar" returnTo="/hesap/kampanyalar">
    {() => <CampaignsPanel />}
  </MemberShell>
);
export const ForumSection = () => (
  <MemberShell current="forum" returnTo="/hesap/forum">
    {(s) => <MyForumPanel session={s} />}
  </MemberShell>
);
export const DataSection = () => (
  <MemberShell current="verilerim" returnTo="/hesap/verilerim">
    {() => <DataPanel />}
  </MemberShell>
);
