import type { ReactNode } from "react";
import { UiTextProvider } from "@/lib/ui-text/client";
import { AUTH_TEXT_PREFIXES, FORUM_TEXT_PREFIXES, MEMBER_TEXT_PREFIXES } from "@/lib/ui-text/fill";
import { pickClientText } from "@/lib/ui-text";

const SETS = { auth: AUTH_TEXT_PREFIXES, member: MEMBER_TEXT_PREFIXES, forum: FORUM_TEXT_PREFIXES } as const;

/**
 * Server wrapper: hands the account / forum screens the copy they read through useT() (K-263: the shell only carries
 * its own subset). Call after initLocale(). `scope` picks the key families, so /giris does not ship the forum copy.
 */
export function MemberText({ scope, children }: { scope: keyof typeof SETS; children: ReactNode }) {
  return <UiTextProvider dict={pickClientText(SETS[scope])}>{children}</UiTextProvider>;
}
