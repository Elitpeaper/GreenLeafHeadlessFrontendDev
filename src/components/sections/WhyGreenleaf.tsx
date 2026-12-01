import { t } from "@/lib/ui-text";
import type { ComponentType, SVGProps } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Family, Leaf, Tag } from "@/components/ui/icons";

type Reason = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** ui-text: `why.<key>.title` / `why.<key>.body` */
  key: "reason1" | "reason2" | "reason3";
  /** brand color for the top band + tinted icon disc */
  band: string;
  tint: string;
};

// Copy: no medical/therapeutic claims, no income promises (CLAUDE.md §5–6).
export const REASONS: Reason[] = [
  {
    icon: Leaf,
    key: "reason1",
    band: "bg-brand-green",
    tint: "bg-green-50",
  },
  {
    icon: Family,
    key: "reason2",
    band: "bg-brand-lime",
    tint: "bg-lime-50",
  },
  {
    icon: Tag,
    key: "reason3",
    band: "bg-brand-blue",
    tint: "bg-blue-50",
  },
];

export function WhyGreenleaf() {
  return (
    <section
      id="neden-greenleaf"
      aria-labelledby="neden-title"
      className="bg-[linear-gradient(180deg,var(--color-blue-50)_0%,#fff_100%)] py-section"
    >
      <div className="mx-auto max-w-page px-gutter">
        <div className="reveal">
          <SectionHeading
            id="neden-title"
            eyebrow="Neden Greenleaf"
            title="Doğaya saygılı, aileye yakın, fiyatı açık"
            align="center"
          />
        </div>
        <ul className="mt-stack grid gap-5 md:grid-cols-3 md:gap-6">
          {REASONS.map(({ icon: Icon, key, band, tint }) => (
            <li
              key={key}
              className="reveal overflow-hidden rounded-lg bg-white shadow-card ring-1 ring-line"
            >
              <div aria-hidden="true" className={`h-1.5 ${band}`} />
              <div className="p-6 md:p-7">
                <span className={`inline-flex size-14 items-center justify-center rounded-full text-green-700 ${tint}`}>
                  <Icon className="size-7" />
                </span>
                <h3 className="mt-5 text-2xl text-ink">{t(`why.${key}.title`)}</h3>
                <p className="mt-3 text-base text-ink-muted">{t(`why.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
