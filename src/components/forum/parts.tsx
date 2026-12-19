"use client";

/** Shared forum pieces: relative time, author chip, topic row, pager, rules box (K-372). Copy: `forum.*`. */
import Link from "@/lib/i18n/Link";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/account/Avatar";
import { Check, ChevronLeft, ChevronRight, Lock, MessageSquare, Pin } from "@/components/ui/lucide";
import type { ForumAuthor, ForumTopicSummary } from "@/lib/forum";
import { linkify } from "@/lib/forum";
import { useLocale } from "@/lib/i18n/client";
import { INTL_TAGS, type Locale } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

export function timeAgo(iso: string, locale: Locale, now = Date.now()): string {
  const diff = (Date.parse(iso) - now) / 1000;
  const rtf = new Intl.RelativeTimeFormat(INTL_TAGS[locale], { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [["minute", 60], ["hour", 3600], ["day", 86400], ["week", 604800], ["month", 2592000], ["year", 31536000]];
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(0, "second");
  let unit: Intl.RelativeTimeFormatUnit = "minute";
  let size = 60;
  for (const [u, s] of steps) if (abs >= s) [unit, size] = [u, s];
  return rtf.format(Math.round(diff / size), unit);
}

export function Time({ iso }: { iso: string }) {
  const locale = useLocale();
  return (
    <time dateTime={iso} title={new Intl.DateTimeFormat(INTL_TAGS[locale], { dateStyle: "long", timeStyle: "short" }).format(new Date(iso))}>
      {timeAgo(iso, locale)}
    </time>
  );
}

export function AuthorChip({ author, size = 32 }: { author: ForumAuthor; size?: number }) {
  const { t } = useT();
  const name = author.id === "deleted" ? t("forum.deletedMember") : author.displayName;
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar name={name} avatar={author.avatarUrl ? { id: author.id, thumb: author.avatarUrl, updatedAt: "" } : null} size={size} />
      <span className="truncate font-medium text-ink">{name}</span>
      {author.official && <span className="rounded-pill bg-green-700 px-2 py-0.5 text-xs font-medium text-white">{t("forum.badge.official")}</span>}
      {author.roles.includes("moderator") && !author.official && <span className="rounded-pill bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-800 ring-1 ring-inset ring-blue-100">{t("forum.badge.moderator")}</span>}
    </span>
  );
}

export function StatusBadges({ topic }: { topic: Pick<ForumTopicSummary, "pinned" | "locked" | "answered"> }) {
  const { t } = useT();
  const base = "inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-medium";
  return (
    <>
      {topic.pinned && (
        <span className={`${base} bg-lime-100 text-lime-700`}>
          <Pin size={12} />
          {t("forum.badge.pinned")}
        </span>
      )}
      {topic.answered && (
        <span className={`${base} bg-green-700 text-white`}>
          <Check size={12} />
          {t("forum.badge.answered")}
        </span>
      )}
      {topic.locked && (
        <span className={`${base} bg-surface-muted text-ink-muted ring-1 ring-inset ring-line`}>
          <Lock size={12} />
          {t("forum.badge.locked")}
        </span>
      )}
    </>
  );
}

export function TopicRow({ topic, showCategory = true }: { topic: ForumTopicSummary; showCategory?: boolean }) {
  const { t, tc } = useT();
  return (
    <li className="relative rounded-xl bg-surface p-4 ring-1 ring-line transition-[box-shadow,translate] duration-250 hover:shadow-tile motion-safe:hover:-translate-y-0.5 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadges topic={topic} />
        {showCategory && <span className="rounded-pill bg-cream-100 px-2.5 py-0.5 text-xs font-medium text-forest-900">{t(`forum.category.${topic.categorySlug}.title`)}</span>}
      </div>
      <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">
        <Link href={`/forum/${topic.categorySlug}/${topic.slug}`} className="after:absolute after:inset-0 hover:text-green-800">
          {topic.title}
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{topic.excerpt}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
        <AuthorChip author={topic.author} size={24} />
        <span className="inline-flex items-center gap-1">
          <MessageSquare size={16} aria-hidden="true" />
          {tc("forum.replies", topic.replyCount)}
        </span>
        <Time iso={topic.lastActivityAt} />
      </p>
    </li>
  );
}

export function Pager({ page, pageCount, onPage }: { page: number; pageCount: number; onPage: (n: number) => void }) {
  const { t } = useT();
  if (pageCount <= 1) return null;
  const btn = "inline-flex size-11 items-center justify-center rounded-pill text-sm font-semibold ring-1 ring-line-strong transition-colors duration-250 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <nav aria-label={t("forum.pager.label")} className="mt-6 flex items-center justify-center gap-3">
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t("listing.pagination.prev")}>
        <ChevronLeft size={18} />
      </button>
      <span className="text-sm text-ink-muted" aria-live="polite">
        {t("forum.pager.of", { sayfa: page, toplam: pageCount })}
      </span>
      <button type="button" className={btn} disabled={page >= pageCount} onClick={() => onPage(page + 1)} aria-label={t("listing.pagination.next")}>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

/** Plain-text post body: line breaks kept, URLs linked with rel="ugc nofollow noopener" (never HTML, K-372 §6.2). */
export function PostBody({ text }: { text: string }) {
  return (
    <p className="whitespace-pre-line break-words text-ink">
      {linkify(text).map((p, i) =>
        p.type === "text" ? (
          p.value
        ) : (
          <a key={i} href={p.href} target="_blank" rel="ugc nofollow noopener" className="font-medium text-green-700 underline">
            {p.value}
          </a>
        ),
      )}
    </p>
  );
}

/** Forum rules (K-372 §6.3): no therapeutic claims, no sales / WhatsApp, no personal data. */
export function RulesBox({ children }: { children?: ReactNode }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="rounded-md bg-cream-50 p-4 ring-1 ring-line">
      <summary className="cursor-pointer text-sm font-semibold text-ink">{t("forum.rules.title")}</summary>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-ink-muted">
        {[1, 2, 3, 4].map((n) => (
          <li key={n}>{t(`forum.rules.${n}`)}</li>
        ))}
      </ol>
      {children}
    </details>
  );
}
