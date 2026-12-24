import categoryImagesFile from "../../content/categories.json";

export type CategoryIconName =
  | "hand"
  | "sujok"
  | "magnet"
  | "support"
  | "needle"
  | "zap"
  | "rehab"
  | "cupping"
  | "massage"
  | "yoga"
  | "pyramid"
  | "guasha"
  | "beauty"
  | "anatomy"
  | "book";

export type Category = {
  slug: string;
  name: string;
  /** Short label used in compact chips and metadata. */
  shortName: string;
  /** One-line factual summary, no medical claims. */
  summary: string;
  description: string;
  /** Image path under /public, or an https:// address. */
  image: string;
  /** Optional description of the category image. */
  imageAlt?: string;
  /** Product slug whose photo is used, or null for the neutral placeholder. */
  coverProduct: string | null;
  icon: CategoryIconName;
  /** Product types that fall under this catalogue heading. */
  subgroups: string[];
  /** Shown on category pages that have no individually listed products yet. */
  rangeOnEnquiry?: string[];
};

const baseCategories: Category[] = [
  {
    slug: "acupressure-instruments",
    name: "Acupressure Instruments",
    shortName: "Acupressure",
    summary: "Mats, slippers, khadau, twisters and hand-held acupressure tools.",
    description:
      "Browse acupressure mats, acupressure slippers, wooden khadau, twisters and related instruments listed in the LRK catalogue. Models and variants are confirmed by our team on enquiry.",
    image:
      "https://res.cloudinary.com/o34o6g3a/image/upload/v1798098877/Acupuncture_Instruments_Wellness_Display.png",
    coverProduct: "acupressure-mat-i-super-copper",
    icon: "hand",
    subgroups: ["Acupressure mats", "Acupressure slippers", "Khadau", "Twisters & discs", "Hand-held tools"],
  },
  {
    slug: "sujok-acupressure-instruments",
    name: "Sujok Acupressure Instruments",
    shortName: "Sujok",
    summary: "Sujok rings, ball rings, paper tape and finger tools.",
    description:
      "Sujok rings, massage rings, ball rings, paper tape and related Sujok instruments from the LRK catalogue. Ask us about available models and set options.",
    image: "/images/categories/sujok-acupressure-instruments.webp",
    coverProduct: "acs-sujok-ring-ball-7-colour",
    icon: "sujok",
    subgroups: ["Sujok rings", "Ball rings", "Paper tape", "Jimmy & finger tools", "Sujok kits"],
  },
  {
    slug: "magnetic-instruments",
    name: "Magnetic Instruments",
    shortName: "Magnetic Therapy",
    summary: "Magnetic bed sheets, belts, magnets and magnetic accessories.",
    description:
      "Explore magnetic bed sheets, back and belly belts, shoulder belts, high-power magnets and other magnetic therapy instruments listed in the LRK catalogue.",
    image: "/images/categories/magnetic-instruments.webp",
    coverProduct: "magnetic-back-belly-belt-551",
    icon: "magnet",
    subgroups: ["Magnetic bed sheets", "Magnetic belts", "High-power magnets", "Magnetic accessories", "Magnetic water stands"],
  },
  {
    slug: "orthopaedic-surgical-supports",
    name: "Orthopaedic & Surgical Supports",
    shortName: "Ortho Supports",
    summary: "Lumbar, posture, knee, cervical, wrist and ankle supports.",
    description:
      "LRK supplies orthopaedic and surgical supports including lumbar and sacro belts, posture braces, knee caps, cervical collars, abdominal belts, arm slings, wrist, ankle, shoulder, calf and elbow supports. Product photography and model details for this category are being added — contact us for the available range.",
    image: "/images/categories/placeholder.svg",
    coverProduct: null,
    icon: "support",
    subgroups: ["Lumbar & sacro belts", "Posture braces", "Knee caps", "Cervical collars", "Abdominal belts", "Limb supports"],
    rangeOnEnquiry: [
      "Lumbar sacro belt",
      "Posture brace",
      "Knee cap",
      "Cervical collar",
      "Abdominal belt",
      "Arm sling",
      "Wrist support",
      "Ankle support",
      "Shoulder support",
      "Calf support",
      "Elbow support",
    ],
  },
  {
    slug: "acupuncture-products",
    name: "Acupuncture Products",
    shortName: "Acupuncture",
    summary: "Acupuncture needles, Sujok needles, tubes and ear seeds.",
    description:
      "Acupuncture needles in multiple pack formats, Sujok hand acupuncture needles, guide tubes and Vaccaria ear seeds from the LRK catalogue. Sizes and pack configurations are confirmed on enquiry.",
    image: "/images/categories/acupuncture-products.webp",
    coverProduct: "acupuncture-needles-tube-pack",
    icon: "needle",
    subgroups: ["Acupuncture needles", "Sujok needles", "Guide tubes", "Ear seeds"],
  },
  {
    slug: "electrotherapy-stimulators",
    name: "Electrotherapy & Stimulators",
    shortName: "Stimulators",
    summary: "TENS units, multi-channel stimulators and electro probes.",
    description:
      "Browse TENS units and electro stimulator machines in different channel configurations, along with Sujok electro probes and related equipment. Current models are confirmed by our team.",
    image: "/images/categories/electrotherapy-stimulators.webp",
    coverProduct: "acs-tens-10-channel-stimulator",
    icon: "zap",
    subgroups: ["TENS stimulators", "Multi-channel stimulators", "Sujok electro probes", "Pads & leads"],
  },
  {
    slug: "physiotherapy-rehabilitation",
    name: "Physiotherapy & Rehabilitation",
    shortName: "Physio & Rehab",
    summary: "Traction equipment, exercisers and rehabilitation aids.",
    description:
      "Physiotherapy and rehabilitation equipment including spine traction machines, walker-chi exercisers and muscle stimulators. Ask us for the current models available.",
    image: "/images/categories/physiotherapy-rehabilitation.webp",
    coverProduct: "spine-traction-machine",
    icon: "rehab",
    subgroups: ["Traction equipment", "Exercisers", "Muscle stimulators", "Rehabilitation aids"],
  },
  {
    slug: "cupping-hijama",
    name: "Cupping & Hijama",
    shortName: "Cupping & Hijama",
    summary: "Vacuum cupping sets, cups, pumps and cupping accessories.",
    description:
      "Vacuum cupping sets in multiple configurations — plastic, rotary, economy and sets with Guasha and oil — plus cupping accessories from the LRK catalogue.",
    image: "/images/categories/cupping-hijama.webp",
    coverProduct: "vacuum-cupping-set-6-loose",
    icon: "cupping",
    subgroups: ["Vacuum cupping sets", "Cupping pumps & cups", "Digital cupping", "Guasha & oil sets"],
  },
  {
    slug: "massage-equipment",
    name: "Massage Equipment",
    shortName: "Massage",
    summary: "Hand-held massagers, percussion devices and body-care tools.",
    description:
      "Massage equipment from the LRK range, including hand-held body massagers, multiplex massagers, cordless neck and shoulder massagers and percussion massage guns.",
    image: "/images/categories/massage-equipment.webp",
    coverProduct: "acs-body-relief-massager",
    icon: "massage",
    subgroups: ["Hand-held massagers", "Multiplex massagers", "Neck & shoulder massagers", "Massage guns"],
  },
  {
    slug: "yoga-naturopathy",
    name: "Yoga & Naturopathy",
    shortName: "Yoga & Naturopathy",
    summary: "Neti pots, yoga exercisers, hand grips and naturopathy tools.",
    description:
      "Yoga and naturopathy items including neti pots, yoga rope exercisers, hand grips, hand exercisers and portable steam sauna units. Ask us about current options.",
    image: "/images/categories/yoga-naturopathy.webp",
    coverProduct: "acs-nose-cleaner-neti-pot",
    icon: "yoga",
    subgroups: ["Neti pots", "Yoga exercisers", "Hand grips", "Hand exercisers", "Steam & sauna"],
  },
  {
    slug: "pyramid-vaastu",
    name: "Pyramid & Vaastu Products",
    shortName: "Pyramid & Vaastu",
    summary: "Pyramids, yantras, vastu plates and bagua accessories.",
    description:
      "Pyramid and Vaastu products including pyramid sets, Swastik and Om yantras, Navgrah plates and Bagua accessories from the LRK catalogue.",
    image: "/images/categories/pyramid-vaastu.webp",
    coverProduct: "acs-pyramid-set-white-8",
    icon: "pyramid",
    subgroups: ["Pyramid sets", "Yantras", "Navgrah plates", "Bagua & Vaastu accessories"],
  },
  {
    slug: "guasha-moxa-tools",
    name: "Guasha & Moxa Tools",
    shortName: "Guasha & Moxa",
    summary: "Scraping boards, oils and moxa-related tools.",
    description:
      "Guasha and moxa tools listed in the LRK catalogue, including scraping boards and oils. Moxa product photography is being added — contact us for available moxa items.",
    image: "/images/categories/guasha-moxa-tools.webp",
    coverProduct: "cupping-scrapping-oil-board",
    icon: "guasha",
    subgroups: ["Guasha boards", "Scraping oils", "Moxa rolls & accessories"],
  },
  {
    slug: "beauty-instruments",
    name: "Beauty Instruments",
    shortName: "Beauty",
    summary: "Facial and beauty tools from the professional catalogue.",
    description:
      "Beauty instruments from the professional catalogue, including derma rollers and facial tools. Product photography and model details for this category are being added — contact us for the available range.",
    image: "/images/categories/placeholder.svg",
    coverProduct: null,
    icon: "beauty",
    subgroups: ["Derma rollers", "Facial tools", "Beauty accessories"],
    rangeOnEnquiry: ["Derma rollers", "Facial massagers", "Beauty tools & accessories"],
  },
  {
    slug: "anatomy-models-charts",
    name: "Anatomy Models & Charts",
    shortName: "Models & Charts",
    summary: "Acupuncture models, meridian charts and reflexology charts.",
    description:
      "Human anatomy and acupuncture body models, ear models and educational wall charts covering meridians, Sujok and reflexology points.",
    image: "/images/categories/anatomy-models-charts.webp",
    coverProduct: "human-body-acupuncture-model",
    icon: "anatomy",
    subgroups: ["Acupuncture body models", "Ear models", "Meridian charts", "Reflexology charts"],
  },
  {
    slug: "books-publications",
    name: "Books & Publications",
    shortName: "Books",
    summary: "Reference books on Sujok, magnetic therapy and instruments.",
    description:
      "Reference and educational books from the LRK catalogue, covering Sujok therapy, magnetic therapy instruments and related subjects.",
    image: "/images/categories/books-publications.webp",
    coverProduct: "sujok-therapy-book",
    icon: "book",
    subgroups: ["Sujok books", "Magnetic therapy books", "Instrument reference books"],
  },
];

/** The website's own category pictures, before the owner's changes in content/categories.json. */
export const builtInCategories: Category[] = baseCategories;

/** Category pictures changed by the owner at /priceupdate/ (content/categories.json). */
type CategoryImageOverride = { image?: string; imageAlt?: string };
const categoryImages =
  (categoryImagesFile as unknown as { categoryImages?: Record<string, CategoryImageOverride> })
    .categoryImages ?? {};

export function withCategoryImages(
  overrides: Record<string, CategoryImageOverride>,
): Category[] {
  return baseCategories.map((category) => {
    const override = overrides[category.slug];
    if (!override) return category;
    return {
      ...category,
      ...(override.image ? { image: override.image } : {}),
      ...(override.imageAlt ? { imageAlt: override.imageAlt } : {}),
    };
  });
}

export const categories: Category[] = withCategoryImages(categoryImages);

export const categoryBySlug: Record<string, Category> = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
);

export function getCategory(slug: string): Category | undefined {
  return categoryBySlug[slug];
}
