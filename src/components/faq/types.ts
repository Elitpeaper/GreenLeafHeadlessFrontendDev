export interface FaqItem {
  id: string;
  q: string;
  a: string;
  /** K-314: answer used while a page linked from `a` is switched off. Without it the question is hidden meanwhile. */
  aPassive?: string;
}
export interface FaqCategory {
  key: string;
  title: string;
  intro?: string;
  items: FaqItem[];
}
export interface FaqData {
  version?: number | string;
  categories: FaqCategory[];
}
