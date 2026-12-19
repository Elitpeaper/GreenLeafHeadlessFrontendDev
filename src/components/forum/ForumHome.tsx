"use client";

import Link from "@/lib/i18n/Link";
import { useState, type FormEvent } from "react";
import { btnGhost, btnPrimary, card, inputCls, Skeleton } from "@/components/account/ui";
import { Pager, Time, TopicRow } from "@/components/forum/parts";
import { MessageSquare, Plus, Search } from "@/components/ui/lucide";
import { FORUM_POSTING_ENABLED } from "@/config/features";
import { useForumCategories, useForumTopics } from "@/lib/forum/hooks";
import { useLocale } from "@/lib/i18n/client";
import { useT } from "@/lib/ui-text/client";

function NewTopicLink() {
  const { t } = useT();
  if (!FORUM_POSTING_ENABLED) return <p className="text-sm text-ink-muted">{t("forum.readOnly")}</p>;
  return (
    <Link href="/forum/yeni-konu" className={btnPrimary}>
      <Plus size={18} />
      {t("forum.new")}
    </Link>
  );
}

/** /forum: categories, search and the latest conversations (current language by default, "all languages" switch). */
export function ForumHome() {
  const { t, tc } = useT();
  const locale = useLocale();
  const [all, setAll] = useState(false);
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const cats = useForumCategories();
  const topics = useForumTopics({ locale: all ? null : locale, sort: "son-etkinlik", q: q || undefined, page, pageSize: 10 });

  const search = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQ(draft.trim());
  };

  return (
    <div className="mt-8 flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <form role="search" onSubmit={search} className="flex min-w-0 flex-1 gap-2 sm:max-w-lg">
          <label htmlFor="forum-q" className="sr-only">
            {t("forum.search.label")}
          </label>
          <input id="forum-q" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("forum.search.placeholder")} className={`${inputCls} mt-0 flex-1 rounded-pill`} />
          <button type="submit" className={btnGhost} aria-label={t("forum.search.submit")}>
            <Search size={18} />
          </button>
        </form>
        <NewTopicLink />
      </div>

      {!q && (
        <section aria-labelledby="forum-cats">
          <h2 id="forum-cats" className="text-2xl text-ink">
            {t("forum.categories")}
          </h2>
          {!cats.data ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cats.data.map((c) => (
                <li key={c.slug} className={`${card} relative !p-5 transition-[box-shadow,translate] duration-250 hover:shadow-tile motion-safe:hover:-translate-y-0.5`}>
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-ink">
                    <MessageSquare size={20} className="text-green-700" aria-hidden="true" />
                    <Link href={`/forum/${c.slug}`} className="after:absolute after:inset-0 hover:text-green-800">
                      {t(`forum.category.${c.slug}.title`)}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted">{t(`forum.category.${c.slug}.desc`)}</p>
                  <p className="mt-3 text-sm text-ink-muted">
                    {tc("forum.topics", c.topicCount)}
                    {c.lastActivityAt && (
                      <>
                        {" · "}
                        <Time iso={c.lastActivityAt} />
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section aria-labelledby="forum-latest">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="forum-latest" className="text-2xl text-ink">
            {q ? t("forum.search.results", { q }) : t("forum.latest")}
          </h2>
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
        {!topics.data ? (
          <div className="mt-5 flex flex-col gap-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : topics.data.items.length === 0 ? (
          <p className="mt-5 rounded-xl bg-cream-50 p-6 text-center text-ink-muted ring-1 ring-line">{t(q ? "forum.search.empty" : "forum.empty.all")}</p>
        ) : (
          <>
            <ul className="mt-5 flex flex-col gap-3">
              {topics.data.items.map((tp) => (
                <TopicRow key={tp.id} topic={tp} />
              ))}
            </ul>
            <Pager page={topics.data.page} pageCount={topics.data.pageCount} onPage={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
