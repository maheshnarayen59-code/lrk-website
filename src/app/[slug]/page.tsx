import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Mail, Phone } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { PolicyPendingNotice } from "@/components/PolicyPendingNotice";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  POLICY_PENDING_MESSAGE,
  getPolicy,
  policies,
} from "@/data/policies";
import { site } from "@/data/site";
import { policyWebPageJsonLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import { generalWhatsAppLink, telLink } from "@/lib/whatsapp";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Root-level dynamic segment that renders the five policy pages at clean
 * URLs such as /privacy-policy/ and /shipping-policy/. Only the slugs in
 * `policies` are generated; every other value 404s.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return policies.map((policy) => ({ slug: policy.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) return { title: "Policy not found" };

  return buildMetadata({
    title: policy.title,
    description: policy.summary,
    path: `/${policy.slug}/`,
    // Pending policies stay out of search indexes until the owner approves them.
    noindex: !policy.approved,
  });
}

export default async function PolicyPage({ params }: PageProps) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();

  const otherPolicies = policies.filter((p) => p.slug !== policy.slug);
  const [primaryPhone] = site.phones;

  return (
    <>
      <PageHero
        eyebrow="Policies & disclosures"
        title={policy.title}
        description={policy.summary}
        breadcrumbs={[{ name: policy.title, href: `/${policy.slug}/` }]}
      >
        {policy.approved ? (
          <span className="glass-pill">Last updated: {policy.lastUpdated}</span>
        ) : (
          <>
            <span className="glass-pill">Pending owner approval</span>
            <span className="glass-pill">Noindex until approved</span>
          </>
        )}
      </PageHero>

      <section className="section bg-paper">
        <div className="container-lrk">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              {!policy.approved && (
                <PolicyPendingNotice note={policy.statusNote} message={POLICY_PENDING_MESSAGE} />
              )}

              <div className={`prose-lrk max-w-none ${policy.approved ? "" : "mt-10"}`}>
                {policy.sections.map((section) => (
                  <section key={section.heading} className="mt-10 first:mt-0">
                    <h2 className="title-md text-forest-900">{section.heading}</h2>
                    {section.paragraphs?.map((paragraph) => (
                      <p key={paragraph} className="mt-4 text-[0.95rem] leading-[1.85] text-ink-700">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-5 space-y-3.5">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-3">
                            <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-emerald-800">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                            <span className="text-[0.95rem] leading-[1.8] text-ink-700">
                              {bullet}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {section.closing?.map((paragraph) => (
                      <p key={paragraph} className="mt-4 text-[0.95rem] leading-[1.85] text-ink-700">
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}
              </div>

              <div className="mt-12 rounded-[1.5rem] border border-line bg-card p-6 shadow-card sm:p-7">
                <p className="eyebrow eyebrow-plain text-[0.64rem]">Questions about this policy?</p>
                <h2 className="mt-2.5 font-display text-[1.3rem] font-bold tracking-[-0.02em] text-forest-900">
                  Talk to our team directly.
                </h2>
                <p className="mt-2.5 max-w-xl text-[0.9rem] leading-relaxed text-ink-600">
                  {policy.approved
                    ? "Our team can explain how your enquiry or purchase is handled."
                    : "Until the approved policy is published, our team can explain how your enquiry or purchase is handled."}{" "}
                  Reach us on WhatsApp, by phone during store hours ({site.hours.display}), or by
                  email.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <WhatsAppButton href={generalWhatsAppLink()} variant="whatsapp" size="sm">
                    Ask on WhatsApp
                  </WhatsAppButton>
                  <a href={telLink(primaryPhone.tel)} className="btn btn-outline-dark btn-sm">
                    <Phone className="h-4 w-4 text-gold-700" aria-hidden="true" />
                    {primaryPhone.label}
                  </a>
                  <a href={`mailto:${site.email}`} className="btn btn-outline-dark btn-sm">
                    <Mail className="h-4 w-4 text-gold-700" aria-hidden="true" />
                    Email us
                  </a>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4">
              <div className="space-y-5 lg:sticky lg:top-28">
                <div className="rounded-[1.5rem] border border-line bg-card p-5 shadow-card">
                  <h2 className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-gold-700">
                    All policies
                  </h2>
                  <ul className="mt-4 space-y-1.5">
                    <li>
                      <span
                        aria-current="page"
                        className="flex items-center justify-between gap-2 rounded-xl bg-emerald-800 px-3.5 py-2.5 font-display text-[0.84rem] font-bold text-ivory-50"
                      >
                        {policy.shortTitle}
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-gold-200">
                          You are here
                        </span>
                      </span>
                    </li>
                    {otherPolicies.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/${item.slug}/`}
                          className="group flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-[0.86rem] font-medium text-ink-700 transition-colors hover:bg-ivory-200/80 hover:text-forest-900"
                        >
                          {item.shortTitle}
                          <span className="flex items-center gap-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-gold-700">
                            {item.approved ? "" : "Pending"}
                            <ArrowUpRight
                              className="h-3 w-3 text-ink-400 transition-colors group-hover:text-gold-600"
                              aria-hidden="true"
                            />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[1.5rem] border border-gold-400/45 bg-gold-100/45 p-5 text-[0.84rem] leading-relaxed text-ink-600">
                  <p className="font-display text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-gold-700">
                    Please note
                  </p>
                  <p className="mt-2">
                    Online checkout is not live on this website yet, and Cash on Delivery is not
                    available. No payment is collected through this website.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <JsonLd data={policyWebPageJsonLd(policy)} />
    </>
  );
}
