"use client";

import { useRouter } from "next/navigation";
import Link from "@/lib/i18n/Link";
import { useEffect, useState, type FormEvent } from "react";
import { btnGhost, btnPrimary, card, CheckField, Notice, Skeleton, TextArea } from "@/components/account/ui";
import { AuthorChip, Pager, PostBody, RulesBox, StatusBadges, Time } from "@/components/forum/parts";
import { Check, Flag, Pencil, ThumbsUp, Trash2 } from "@/components/ui/lucide";
import { FORUM_TERMS_VERSION } from "@/config/forum";
import { FORUM_POSTING_ENABLED } from "@/config/features";
import { account } from "@/lib/account";
import { useSession } from "@/lib/account/hooks";
import { forum, FORUM_LIMITS, type ForumReportReason } from "@/lib/forum";
import { useForumReplies, useForumTopic } from "@/lib/forum/hooks";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref } from "@/lib/i18n/config";
import { usePathname } from "@/lib/i18n/client";
import { useT } from "@/lib/ui-text/client";

const REASONS: ForumReportReason[] = ["spam", "hakaret", "saglik-iddiasi", "kisisel-veri", "satis-reklam", "diger"];

/** Maps a failed post to forum copy (falls back to the shared auth.error.* family). */
export function useForumError() {
  const { t } = useT();
  return (error: string) => (["rate-limited", "invalid-input", "not-signed-in"].includes(error) ? t(`forum.error.${error}`) : t(`auth.error.${error}`, { sn: "60" }));
}

function ReportBox({ type, id, onClose }: { type: "topic" | "reply"; id: string; onClose: () => void }) {
  const { t } = useT();
  const [reason, setReason] = useState<ForumReportReason>("spam");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await forum.report({ target: { type, id }, reason, note: note.trim() || null });
    setBusy(false);
    if (r.ok) setDone(true);
  }
  if (done) return <Notice tone="success">{t("forum.report.thanks")}</Notice>;
  return (
    <form onSubmit={submit} className="mt-3 flex flex-col gap-3 rounded-md bg-cream-50 p-4 ring-1 ring-line">
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-semibold text-ink">{t("forum.report.reason")}</legend>
        {REASONS.map((r) => (
          <label key={r} className="flex min-h-11 items-center gap-3 text-sm text-ink">
            <input type="radio" name={`reason-${id}`} checked={reason === r} onChange={() => setReason(r)} className="size-5 accent-green-700" />
            {t(`forum.report.reason.${r}`)}
          </label>
        ))}
      </fieldset>
      <TextArea label={t("forum.report.note")} value={note} onChange={setNote} rows={3} maxLength={300} />
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className={btnPrimary}>
          {t("forum.report.send")}
        </button>
        <button type="button" onClick={onClose} className={btnGhost}>
          {t("member.cancel")}
        </button>
      </div>
    </form>
  );
}

function Actions({ type, id, authorId, helpful, ownsTopic, accepted, onAccept, onEdit, onDeleted }: { type: "topic" | "reply"; id: string; authorId: string; helpful: number; ownsTopic?: boolean; accepted?: boolean; onAccept?: () => void; onEdit: () => void; onDeleted: () => void }) {
  const { t } = useT();
  const { session } = useSession();
  const [mine2, setMine2] = useState<{ count: number; pressed: boolean } | null>(null);
  const count = mine2?.count ?? helpful;
  const pressed = mine2?.pressed ?? false;
  const [reporting, setReporting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const mine = session?.member.id === authorId;
  const link = "inline-flex min-h-11 items-center gap-1.5 rounded-pill px-3 text-sm font-medium text-ink-muted transition-colors duration-250 hover:bg-green-50 hover:text-green-800";

  return (
    <div className="mt-4 border-t border-line pt-2">
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          aria-pressed={pressed}
          disabled={!session}
          title={session ? undefined : t("forum.helpful.login")}
          onClick={async () => {
            const r = await forum.toggleHelpful({ type, id });
            if (r.ok) setMine2({ count: r.value.count, pressed: r.value.helpful });
          }}
          className={`${link} aria-pressed:bg-green-50 aria-pressed:text-green-800 disabled:opacity-60`}
        >
          <ThumbsUp size={16} />
          {t("forum.helpful")} · {count}
        </button>
        {ownsTopic && onAccept && (
          <button type="button" onClick={onAccept} className={link}>
            <Check size={16} />
            {t(accepted ? "forum.answer.unmark" : "forum.answer.mark")}
          </button>
        )}
        {session && (
          <button type="button" aria-expanded={reporting} onClick={() => setReporting((r) => !r)} className={link}>
            <Flag size={16} />
            {t("forum.report")}
          </button>
        )}
        {mine && FORUM_POSTING_ENABLED && !confirm && (
          <>
            <button type="button" onClick={onEdit} className={link}>
              <Pencil size={16} />
              {t("member.edit")}
            </button>
            <button type="button" onClick={() => setConfirm(true)} className={link}>
              <Trash2 size={16} />
              {t("member.delete")}
            </button>
          </>
        )}
        {confirm && (
          <>
            <span className="px-2 text-sm text-ink">{t("forum.delete.confirm")}</span>
            <button
              type="button"
              onClick={async () => {
                await forum.deletePost({ type, id });
                onDeleted();
              }}
              className={link}
            >
              {t("member.delete.yes")}
            </button>
            <button type="button" onClick={() => setConfirm(false)} className={link}>
              {t("member.cancel")}
            </button>
          </>
        )}
      </div>
      {reporting && <ReportBox type={type} id={id} onClose={() => setReporting(false)} />}
    </div>
  );
}

function Editor({ initial, max, onSave, onCancel }: { initial: string; max: number; onSave: (v: string) => Promise<string | null>; onCancel: () => void }) {
  const { t } = useT();
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr(await onSave(v));
      }}
    >
      <TextArea label={t("forum.edit.label")} value={v} onChange={setV} maxLength={max} error={err ?? undefined} rows={5} />
      <div className="flex gap-3">
        <button type="submit" className={btnPrimary}>
          {t("member.save")}
        </button>
        <button type="button" onClick={onCancel} className={btnGhost}>
          {t("member.cancel")}
        </button>
      </div>
    </form>
  );
}

function ReplyBox({ topicId, locked, onPosted }: { topicId: string; locked: boolean; onPosted: () => void }) {
  const { t } = useT();
  const errText = useForumError();
  const { session } = useSession();
  const path = usePathname();
  const draftKey = `gl-forum-draft:${topicId}`;
  // Draft survives the sign-in round trip (sessionStorage, K-370 §5.2). The first render of this box is after the topic loaded, so no mismatch.
  const [body, setBody] = useState(() => {
    try {
      return sessionStorage.getItem(draftKey) ?? "";
    } catch {
      return "";
    }
  });
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [needLogin, setNeedLogin] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      if (body) sessionStorage.setItem(draftKey, body);
      else sessionStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
  }, [body, draftKey]);

  if (!FORUM_POSTING_ENABLED) return <Notice tone="info">{t("forum.readOnly")}</Notice>;
  if (locked) return <Notice tone="info">{t("forum.locked.notice")}</Notice>;

  const needsTerms = !!session && session.member.consents.forumTermsVersion !== FORUM_TERMS_VERSION;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (!session) return setNeedLogin(true);
    if (body.trim().length < FORUM_LIMITS.replyMin) return setError(t("auth.error.field.short"));
    if (needsTerms && !terms) return setError(t("forum.terms.required"));
    setBusy(true);
    if (needsTerms) await account.updateConsents({ forumTermsVersion: FORUM_TERMS_VERSION });
    const r = await forum.createReply({ topicId, body });
    setBusy(false);
    if (r.ok) {
      setBody("");
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        /* ignore */
      }
      onPosted();
    } else setError(errText(r.error));
  }

  return (
    <form onSubmit={submit} noValidate className={`${card} flex flex-col gap-4`} aria-labelledby="reply-t">
      <h2 id="reply-t" className="text-xl text-ink">
        {t("forum.reply.title")}
      </h2>
      <TextArea label={t("forum.reply.label")} value={body} onChange={setBody} rows={5} maxLength={FORUM_LIMITS.replyMax} error={error} hint={t("forum.reply.hint", { max: FORUM_LIMITS.replyMax })} />
      {needsTerms && (
        <>
          <RulesBox />
          <CheckField checked={terms} onChange={setTerms}>
            {t("forum.terms.accept")}
          </CheckField>
        </>
      )}
      {needLogin && !session && (
        <Notice tone="info">
          {t("forum.reply.login")}{" "}
          <Link href={`/giris?donus=${encodeURIComponent(path)}`} className="font-medium underline">
            {t("auth.login.cta")}
          </Link>
        </Notice>
      )}
      <button type="submit" disabled={busy} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t("forum.reply.send")}
      </button>
    </form>
  );
}

/** /forum/[kategori]/[konu]: the topic, its replies (answer marking, helpful, report, edit/delete own) and the reply box. */
export function TopicView({ id, segment }: { id: string; segment: string }) {
  const { t, tc } = useT();
  const router = useRouter();
  const locale = useLocale();
  const { session } = useSession();
  const errText = useForumError();
  const [page, setPage] = useState(1);
  const topic = useForumTopic(id);
  const replies = useForumReplies(id, page);
  const [editing, setEditing] = useState<string | null>(null);
  const tp = topic.data;

  // A stale slug keeps working: the id is authoritative (K-375).
  useEffect(() => {
    if (tp && tp.slug !== segment) router.replace(localizeHref(locale, `/forum/${tp.categorySlug}/${tp.slug}`));
  }, [tp, segment, router, locale]);

  const refresh = () => {
    topic.reload();
    replies.reload();
  };

  if (topic.loading && !tp) return <div className="mt-8"><Skeleton className="h-72" /></div>;
  if (!tp) {
    return (
      <div className="mt-8 rounded-xl bg-cream-50 p-8 text-center ring-1 ring-line">
        <p className="font-medium text-ink">{t("forum.notFound.title")}</p>
        <Link href="/forum" className={`${btnPrimary} mt-4`}>
          {t("forum.backToForum")}
        </Link>
      </div>
    );
  }

  const removed = tp.status === "hidden" || tp.status === "deleted";
  const ownsTopic = session?.member.id === tp.author.id;

  return (
    <div className="mt-8 flex flex-col gap-6">
      <article className={card} aria-labelledby="topic-t">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadges topic={tp} />
          <span className="rounded-pill bg-cream-100 px-2.5 py-0.5 text-xs font-medium text-forest-900">{t(`forum.category.${tp.categorySlug}.title`)}</span>
        </div>
        <h2 id="topic-t" className="mt-3 text-3xl text-ink">
          {removed ? t("forum.removed") : tp.title}
        </h2>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
          <AuthorChip author={tp.author} />
          <Time iso={tp.createdAt} />
          {tp.editedAt && <span>· {t("forum.edited")}</span>}
        </p>
        <div className="mt-5">
          {removed ? (
            <p className="rounded-md bg-surface-muted p-3 text-sm italic text-ink-muted">{t("forum.removed")}</p>
          ) : editing === tp.id ? (
            <Editor
              initial={tp.body}
              max={FORUM_LIMITS.bodyMax}
              onCancel={() => setEditing(null)}
              onSave={async (v) => {
                const r = await forum.editPost({ type: "topic", id: tp.id, body: v, title: tp.title });
                if (r.ok) {
                  setEditing(null);
                  refresh();
                  return null;
                }
                return errText(r.error);
              }}
            />
          ) : (
            <PostBody text={tp.body} />
          )}
        </div>
        {!removed && <Actions type="topic" id={tp.id} authorId={tp.author.id} helpful={tp.helpfulCount} onEdit={() => setEditing(tp.id)} onDeleted={refresh} />}
      </article>

      <section aria-labelledby="replies-t">
        <h2 id="replies-t" className="text-2xl text-ink">
          {tc("forum.replies", replies.data?.total ?? tp.replyCount)}
        </h2>
        {replies.data && replies.data.items.length > 0 ? (
          <>
            <ol className="mt-4 flex flex-col gap-3">
              {replies.data.items.map((r) => {
                const gone = r.status !== "published";
                const accepted = tp.acceptedReplyId === r.id;
                return (
                  <li key={r.id} className={`rounded-xl p-5 ring-1 ${accepted ? "bg-green-50 ring-green-700" : "bg-surface ring-line"}`}>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
                      <AuthorChip author={r.author} />
                      <Time iso={r.createdAt} />
                      {r.editedAt && <span>· {t("forum.edited")}</span>}
                      {accepted && (
                        <span className="inline-flex items-center gap-1 rounded-pill bg-green-700 px-2.5 py-0.5 text-xs font-medium text-white">
                          <Check size={12} />
                          {t("forum.badge.answer")}
                        </span>
                      )}
                    </p>
                    <div className="mt-3">
                      {gone ? (
                        <p className="rounded-md bg-surface-muted p-3 text-sm italic text-ink-muted">{t("forum.removed")}</p>
                      ) : editing === r.id ? (
                        <Editor
                          initial={r.body}
                          max={FORUM_LIMITS.replyMax}
                          onCancel={() => setEditing(null)}
                          onSave={async (v) => {
                            const res = await forum.editPost({ type: "reply", id: r.id, body: v });
                            if (res.ok) {
                              setEditing(null);
                              refresh();
                              return null;
                            }
                            return errText(res.error);
                          }}
                        />
                      ) : (
                        <PostBody text={r.body} />
                      )}
                    </div>
                    {!gone && (
                      <Actions
                        type="reply"
                        id={r.id}
                        authorId={r.author.id}
                        helpful={r.helpfulCount}
                        ownsTopic={ownsTopic && !tp.locked}
                        accepted={accepted}
                        onAccept={async () => {
                          await forum.markAnswer({ topicId: tp.id, replyId: accepted ? null : r.id });
                          refresh();
                        }}
                        onEdit={() => setEditing(r.id)}
                        onDeleted={refresh}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
            <Pager page={replies.data.page} pageCount={replies.data.pageCount} onPage={setPage} />
          </>
        ) : (
          <p className="mt-4 rounded-xl bg-cream-50 p-6 text-center text-ink-muted ring-1 ring-line">{t("forum.replies.none")}</p>
        )}
      </section>

      {!removed && <ReplyBox topicId={tp.id} locked={tp.locked} onPosted={refresh} />}
    </div>
  );
}
