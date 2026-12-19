"use client";

import Link from "@/lib/i18n/Link";
import { useState } from "react";
import { btnPrimary, Skeleton } from "@/components/account/ui";
import { Pager, TopicRow } from "@/components/forum/parts";
import { Plus } from "@/components/ui/lucide";
import { FORUM_POSTING_ENABLED } from "@/config/features";
import { useMember } from "@/lib/account/hooks";
import type { ForumTopicSort } from "@/lib/forum";
import { useForumTopics } from "@/lib/forum/hooks";
import { useLocale } from "@/lib/i18n/client";
import { useT } from "@/lib/ui-text/client";

const SORTS: ForumTopicSort[] = ["son-etkinlik", "yeni", "cevapsiz"];

/** /forum/[kategori]: sort tabs, language switch, topic list with pager, "new topic" (not for staff-only categories). */
export function CategoryView({ slug, staffOnly }: { slug: string; staffOnly: boolean }) {
  const { t } = useT();
  const locale = useLocale();
  const member = useMember();
  const [sort, setSort] = useState<ForumTopicSort>("son-etkinlik");
  const [all, setAll] = useState(false);
  const [page, setPage] = useState(1);
  const topics = useForumTopics({ categorySlug: slug, locale: all ? null : locale, sort, page, pageSize: 20 });
  const canOpen = !staffOnly || (member?.roles.some((r) => r !== "member") ?? false);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t("forum.sort.label")} className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => {
                setSort(s);
                setPage(1);
              }}
              className="inline-flex min-h-11 items-center rounded-pill px-4 text-sm font-medium text-green-800 ring-1 ring-line-strong transition-colors duration-250 hover:bg-green-50 aria-pressed:bg-green-700 aria-pressed:text-white"
            >
              {t(`forum.sort.${s}`)}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={all}
            onClick={() => {
              setAll((a) => !a);
              setPage(1);
            }}
            className="inline-flex min-h-11 items-center rounded-pill px-4 text-sm font-medium text-green-800 ring-1 ring-line-strong transition-colors duration-250 hover:bg-green-50 aria-pressed:bg-green-700 aria-pressed:text-white"
          >
            {t("forum.allLanguages")}
          </button>
        </div>
        {canOpen &&
          (FORUM_POSTING_ENABLED ? (
            <Link href={`/forum/yeni-konu?kategori=${slug}`} className={btnPrimary}>
              <Plus size={18} />
              {t("forum.new")}
            </Link>
          ) : (
            <p className="text-sm text-ink-muted">{t("forum.readOnly")}</p>
          ))}
      </div>
      {!topics.data ? (
        <div className="mt-6 flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : topics.data.items.length === 0 ? (
        <div className="mt-6 rounded-xl bg-cream-50 p-8 text-center ring-1 ring-line">
          <p className="font-medium text-ink">{t("forum.empty.title")}</p>
          <p className="mt-1 text-ink-muted">{t(staffOnly ? "forum.empty.staff" : "forum.empty.lead")}</p>
        </div>
      ) : (
        <>
          <ul className="mt-6 flex flex-col gap-3">
            {topics.data.items.map((tp) => (
              <TopicRow key={tp.id} topic={tp} showCategory={false} />
            ))}
          </ul>
          <Pager page={topics.data.page} pageCount={topics.data.pageCount} onPage={setPage} />
        </>
      )}
    </div>
  );
}
