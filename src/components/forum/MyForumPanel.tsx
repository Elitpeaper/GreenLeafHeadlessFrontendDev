"use client";

import Link from "@/lib/i18n/Link";
import { btnPrimary, card, Skeleton } from "@/components/account/ui";
import { TopicRow } from "@/components/forum/parts";
import { FORUM_POSTING_ENABLED } from "@/config/features";
import type { Session } from "@/lib/account/types";
import { useForumTopics } from "@/lib/forum/hooks";
import { useT } from "@/lib/ui-text/client";

/** /hesap/forum: the member's own topics. */
export function MyForumPanel({ session }: { session: Session }) {
  const { t } = useT();
  const topics = useForumTopics({ authorId: session.member.id, locale: null, sort: "yeni", pageSize: 50 });
  return (
    <section className={card} aria-labelledby="myforum-t">
      <h2 id="myforum-t" className="text-2xl text-ink">
        {t("member.forum.title")}
      </h2>
      {!topics.data ? (
        <Skeleton className="mt-5 h-28" />
      ) : topics.data.items.length === 0 ? (
        <div className="mt-5 rounded-xl bg-cream-50 p-6 text-center ring-1 ring-line">
          <p className="font-medium text-ink">{t("member.forum.empty")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/forum" className={btnPrimary}>
              {t("member.dash.forum")}
            </Link>
            {FORUM_POSTING_ENABLED && (
              <Link href="/forum/yeni-konu" className={btnPrimary}>
                {t("forum.new")}
              </Link>
            )}
          </div>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {topics.data.items.map((tp) => (
            <TopicRow key={tp.id} topic={tp} />
          ))}
        </ul>
      )}
    </section>
  );
}
