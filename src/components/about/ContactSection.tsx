import Link from "@/lib/i18n/Link";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { siteReady } from "@/components/coming-soon/placeholders";
import { t } from "@/components/sections/copy";
import { creamCta, creamLink } from "@/components/sections/PageHero";
import { Instagram, Leaf, Mail, Phone } from "@/components/ui/lucide";
import { isPagePassive } from "@/config/page-status";
import { site } from "@/config/site";

/**
 * K-313 contact block (moved from /hakkimizda to /hakkimizda/biz-kimiz, K-315): cards go live once site.ts holds real
 * details, else "Çok yakında" (K-182), next to a forest help card. No contact form (K-018).
 */
export function ContactSection() {
  const contact = [
    { key: "email", icon: Mail, label: site.email, href: `mailto:${site.email}`, ready: siteReady.email, name: t("about.contact.email") },
    { key: "phone", icon: Phone, label: site.phone.display, href: `tel:${site.phone.e164}`, ready: siteReady.phone, name: t("about.contact.phone") },
    { key: "instagram", icon: Instagram, label: site.instagram.handle, href: site.instagram.url, ready: true, name: t("about.contact.instagram"), external: true },
  ];
  return (
    <section id="iletisim" aria-labelledby="contact-title" className="mx-auto max-w-page scroll-mt-32 px-gutter py-section">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <h2 id="contact-title" className="text-3xl text-ink lg:text-4xl">
            {t("about.contact.title")}
          </h2>
          <p className="mt-3 max-w-prose text-lg text-ink-muted">{t("about.contact.lead")}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {contact.map(({ key, icon: Icon, label, href, ready, name, external }) => (
              <li key={key}>
                {ready ? (
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex h-full flex-col gap-4 rounded-tile bg-surface p-6 shadow-xs ring-1 ring-line transition-[box-shadow,translate] duration-250 hover:shadow-tile motion-safe:hover:-translate-y-0.5"
                  >
                    <span className="grid size-12 place-items-center rounded-full bg-green-50 ring-1 ring-green-100">
                      <Icon size={22} className="text-green-700" />
                    </span>
                    <span>
                      <span className="block text-sm text-ink-muted">{name}</span>
                      <span className="mt-1 block break-all text-lg font-medium text-ink group-hover:text-green-800">{label}</span>
                      {external && <span className="sr-only"> ({t("common.opensNewTab")})</span>}
                    </span>
                  </a>
                ) : (
                  <div className="flex h-full flex-col gap-4 rounded-tile bg-surface p-6 shadow-xs ring-1 ring-line">
                    <span className="grid size-12 place-items-center rounded-full bg-green-50 ring-1 ring-green-100">
                      <Icon size={22} className="text-green-700" />
                    </span>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-medium text-ink">{name}</span>
                      <ComingSoonBadge />
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
        <aside className="relative isolate overflow-hidden rounded-tile bg-gradient-forest-deep p-7 text-cream-100 shadow-long sm:p-9">
          <Leaf size={180} aria-hidden="true" className="absolute -bottom-10 -right-8 -z-10 rotate-12 text-cream-100/10" />
          <p className="text-sm font-semibold uppercase tracking-eyebrow text-lime-200">{t("about.contact.help.eyebrow")}</p>
          <h3 className="mt-3 text-2xl text-cream-50">{t("about.contact.help.title")}</h3>
          <p className="mt-2 text-cream-100/85">{t("about.contact.help.body")}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Link href="/sss" className={creamCta}>
              {t("about.contact.help.faq")}
            </Link>
            {!isPagePassive("/uye-ol") && (
              <Link href="/uye-ol" className={creamLink}>
                {t("about.contact.help.member")} <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
