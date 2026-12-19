"use client";

/** Forum data hooks: a tiny load/reload helper instead of a data library (K-256: nothing to add for four screens). */
import { useCallback, useEffect, useState } from "react";
import { forum, type ForumCategory, type ForumPage, type ForumReply, type ForumTopic, type ForumTopicQuery, type ForumTopicSummary } from "./index";

export interface Loaded<T> {
  data: T | undefined;
  loading: boolean;
  reload: () => void;
}

function useLoad<T>(load: () => Promise<T>, key: string): Loaded<T> {
  const [tick, setTick] = useState(0);
  const full = `${key}#${tick}`;
  const [res, setRes] = useState<{ key: string; data: T | undefined }>();
  useEffect(() => {
    let live = true;
    load()
      .then((data) => live && setRes({ key: full, data }))
      .catch(() => live && setRes({ key: full, data: undefined }));
    return () => {
      live = false;
    };
    // `load` is rebuilt every render; the key already describes its inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  // Previous data stays visible while the next page loads (no flash of skeletons).
  return { data: res?.data, loading: res?.key !== full, reload: useCallback(() => setTick((n) => n + 1), []) };
}

export const useForumCategories = (): Loaded<ForumCategory[]> => useLoad(() => forum.listCategories(), "cats");

export const useForumTopics = (query: ForumTopicQuery): Loaded<ForumPage<ForumTopicSummary>> =>
  useLoad(() => forum.listTopics(query), JSON.stringify(query));

export const useForumTopic = (id: string): Loaded<ForumTopic | null> => useLoad(() => forum.getTopic(id), `t:${id}`);

export const useForumReplies = (topicId: string, page = 1): Loaded<ForumPage<ForumReply>> =>
  useLoad(() => forum.listReplies(topicId, page), `r:${topicId}:${page}`);
