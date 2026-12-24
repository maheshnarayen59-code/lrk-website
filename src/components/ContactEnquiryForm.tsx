"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "@/components/EnquiryForm";
import {
  ENQUIRY_SUBJECTS,
  FIELD_LIMITS,
  type EnquirySubject,
} from "@/lib/validation";

const TITLE = "Send us an enquiry";
const DESCRIPTION =
  "Not sure who to ask? Fill this in and our team will get back to you about products, pricing, an online order within Hyderabad or a store visit. Fields marked * are required.";

function isEnquirySubject(value: string | null): value is EnquirySubject {
  return ENQUIRY_SUBJECTS.some((subject) => subject.value === value);
}

/**
 * Reads optional `?subject=` and `?message=` parameters so links elsewhere on
 * the site (or in WhatsApp replies) can pre-fill the contact form. Wrapped in
 * Suspense because the site is statically exported.
 */
function ContactEnquiryFormWithQuery() {
  const searchParams = useSearchParams();
  const subjectParam = searchParams.get("subject");
  const messageParam = searchParams.get("message");

  return (
    <EnquiryForm
      formId="contact-enquiry"
      defaultSubject={isEnquirySubject(subjectParam) ? subjectParam : "general"}
      initialMessage={messageParam ? messageParam.slice(0, FIELD_LIMITS.message.max) : ""}
      title={TITLE}
      description={DESCRIPTION}
    />
  );
}

export function ContactEnquiryForm() {
  return (
    <Suspense
      fallback={
        <EnquiryForm
          formId="contact-enquiry"
          defaultSubject="general"
          title={TITLE}
          description={DESCRIPTION}
        />
      }
    >
      <ContactEnquiryFormWithQuery />
    </Suspense>
  );
}
