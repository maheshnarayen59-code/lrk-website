/**
 * LRK catalogue product records.
 *
 * Phase 1 rules:
 * - No prices, stock quantities, ratings or reviews are stored on the product
 *   records. Prices live separately in ./prices.ts (currently sample figures),
 *   so the catalogue records stay neutral and factual.
 * - `code` is the reference printed in the LRK catalogue (not a live SKU).
 * - Descriptions are neutral and factual. No medical or therapeutic outcome
 *   claims are made anywhere in this data.
 * - To add or edit products, update this file (and add the matching image in
 *   /public/images/products). No component changes are required.
 */

export type Product = {
  slug: string;
  name: string;
  /** Catalogue reference printed in the LRK catalogue, if any. */
  code?: string;
  category: string;
  /** Used by the "Product type" filter. */
  type: string;
  image: string;
  imageAlt: string;
  /** Short factual description shown on cards and detail pages. */
  description: string;
  /** Verified catalogue details (sizes, counts, set contents) if known. */
  details?: string[];
  /** Highlighted on the home page. */
  featured?: boolean;
  /** Search synonyms / alternative names to improve catalogue search. */
  keywords?: string[];
};

const img = (slug: string) => `/images/products/${slug}.webp`;

export const products: Product[] = [
  // ---------------------------------------------------------------- Acupressure instruments
  {
    slug: "acupressure-mat-i-super-copper",
    name: "Acupressure Mat I – Super with Copper",
    code: "111",
    category: "acupressure-instruments",
    type: "Mats",
    image: img("acupressure-mat-i-super-copper"),
    imageAlt: "Red acupressure mat with yellow pyramid centre, LRK catalogue model 111",
    description:
      "Acupressure mat with a red pyramid-node surface and copper-tone centre, listed as model 111 in the LRK catalogue.",
    details: ["Catalogue model: 111", "Red mat with yellow pyramid centre"],
    featured: true,
    keywords: ["acupressure mat", "mat", "copper", "111"],
  },
  {
    slug: "acupressure-mat-iii-general",
    name: "Acupressure Mat III – General",
    code: "113",
    category: "acupressure-instruments",
    type: "Mats",
    image: img("acupressure-mat-iii-general"),
    imageAlt: "Purple acupressure mat with raised nodes, LRK catalogue model 113",
    description:
      "General-purpose acupressure mat with a grid of raised nodes on a purple base, catalogue ref. 113.",
    details: ["Catalogue model: 113"],
    keywords: ["acupressure mat", "general", "purple", "113"],
  },
  {
    slug: "acupressure-mat-vii-wooden",
    name: "Acupressure Mat VII – Wooden",
    code: "305",
    category: "acupressure-instruments",
    type: "Mats",
    image: img("acupressure-mat-vii-wooden"),
    imageAlt: "Wooden acupressure mat with raised wooden beads, LRK catalogue model 305",
    description:
      "Acupressure mat with a wooden-bead surface and carry handle, catalogue ref. 305.",
    details: ["Catalogue model: 305", "Wooden bead surface with carry handle"],
    featured: true,
    keywords: ["acupressure mat", "wooden", "mat", "305"],
  },
  {
    slug: "k-star-acu-magnetic-mat",
    name: "K-Star Acu Magnetic Mat with Spring",
    code: "517",
    category: "acupressure-instruments",
    type: "Mats",
    image: img("k-star-acu-magnetic-mat"),
    imageAlt: "Black K-Star acu magnetic mat with spring-mounted points, LRK catalogue model 517",
    description:
      "Acu magnetic mat with spring-mounted K-Star points on a woven base, catalogue ref. 517.",
    details: ["Catalogue model: 517", "K-Star spring-point surface"],
    keywords: ["mat", "k-star", "magnetic", "spring", "517"],
  },
  {
    slug: "acupressure-slipper-unisex",
    name: "Acupressure Slipper – Unisex",
    code: "179",
    category: "acupressure-instruments",
    type: "Slippers & Khadau",
    image: img("acupressure-slipper-unisex"),
    imageAlt: "Grey and black unisex acupressure slippers with raised nodes, LRK catalogue model 179",
    description:
      "Unisex acupressure slippers with a raised-node footbed and adjustable strap, catalogue ref. 179.",
    details: ["Catalogue model: 179", "Unisex style"],
    featured: true,
    keywords: ["slipper", "slippers", "chappal", "footwear", "179"],
  },
  {
    slug: "acupressure-slipper-uni",
    name: "Acupressure Slipper – Uni",
    code: "503",
    category: "acupressure-instruments",
    type: "Slippers & Khadau",
    image: img("acupressure-slipper-uni"),
    imageAlt: "Blue and red acupressure slippers with printed footbed, LRK catalogue model 503",
    description:
      "Unisex acupressure slippers with a blue and red printed footbed, catalogue ref. 503.",
    details: ["Catalogue model: 503", "Unisex style"],
    keywords: ["slipper", "slippers", "footwear", "503"],
  },
  {
    slug: "acupressure-slipper-k-star",
    name: "Acupressure Slipper – K-Star",
    code: "513",
    category: "acupressure-instruments",
    type: "Slippers & Khadau",
    image: img("acupressure-slipper-k-star"),
    imageAlt: "Red and black K-Star acupressure slippers, LRK catalogue model 513",
    description:
      "Acupressure slippers in a red and black K-Star design, catalogue ref. 513.",
    details: ["Catalogue model: 513", "K-Star design"],
    keywords: ["slipper", "slippers", "k-star", "513"],
  },
  {
    slug: "acu-pakua-spring-slipper",
    name: "Acu Pakua Spring Slipper",
    code: "107",
    category: "acupressure-instruments",
    type: "Slippers & Khadau",
    image: img("acu-pakua-spring-slipper"),
    imageAlt: "Black acu pakua spring slippers with multi-colour nodes, LRK catalogue model 107",
    description:
      "Open-toe acu pakua spring slippers with a multi-colour raised-node footbed, catalogue ref. 107.",
    details: ["Catalogue model: 107", "Spring-style sole"],
    keywords: ["slipper", "pakua", "spring", "107"],
  },
  {
    slug: "acupressure-khadau-wooden",
    name: "Acupressure Khadau – Wooden",
    code: "375",
    category: "acupressure-instruments",
    type: "Slippers & Khadau",
    image: img("acupressure-khadau-wooden"),
    imageAlt: "Wooden acupressure khadau with beaded surface and fabric straps, LRK catalogue model 375",
    description:
      "Wooden acupressure khadau with a raised-bead surface and fabric toe straps, catalogue ref. 375.",
    details: ["Catalogue model: 375", "Wooden khadau with fabric straps"],
    keywords: ["khadau", "wooden", "slippers", "375"],
  },
  {
    slug: "acs-twister-body-disc",
    name: "LRK Twister – Body Weight Reducer Disc",
    code: "700",
    category: "acupressure-instruments",
    type: "Twisters & Discs",
    image: img("acs-twister-body-disc"),
    imageAlt: "Purple round body-weight reducer twister disc with raised points, LRK catalogue model 700",
    description:
      "Round twister disc with raised acupressure points, listed as the body weight reducer disc, catalogue ref. 700.",
    details: ["Catalogue model: 700", "Round disc with raised points"],
    keywords: ["twister", "disc", "700"],
  },
  {
    slug: "acs-twister-slim-soft",
    name: "LRK Twister – Slim & Soft",
    code: "104",
    category: "acupressure-instruments",
    type: "Twisters & Discs",
    image: img("acs-twister-slim-soft"),
    imageAlt: "Yellow round LRK twister disc with raised nodes and black centre pads, LRK catalogue model 104",
    description:
      "Round twister disc with a raised-node surface, listed as the Slim & Soft variant, catalogue ref. 104.",
    details: ["Catalogue model: 104"],
    keywords: ["twister", "disc", "slim", "104"],
  },

  // ---------------------------------------------------------------- Sujok
  {
    slug: "acs-sujok-ring-wrist-vega",
    name: "LRK Sujok Ring – Wrist / Vega",
    code: "293",
    category: "sujok-acupressure-instruments",
    type: "Sujok Rings",
    image: img("acs-sujok-ring-wrist-vega"),
    imageAlt: "Silver-coloured Sujok massage ring with spring points, LRK catalogue model 293",
    description:
      "Sujok massage ring with spring-style metal points, listed as Wrist / Vega, catalogue ref. 293.",
    details: ["Catalogue model: 293"],
    keywords: ["sujok", "ring", "wrist", "vega", "293"],
  },
  {
    slug: "acs-sujok-ring-general-small",
    name: "LRK Sujok Massage Ring – General / Small",
    code: "126",
    category: "sujok-acupressure-instruments",
    type: "Sujok Rings",
    image: img("acs-sujok-ring-general-small"),
    imageAlt: "Pair of small Sujok massage rings with spring points on a dark background, LRK catalogue model 126",
    description:
      "Pair of small Sujok massage rings with spring points, listed as General / Small, catalogue ref. 126.",
    details: ["Catalogue model: 126"],
    keywords: ["sujok", "ring", "small", "126"],
  },
  {
    slug: "acs-sujok-ring-colour-medium",
    name: "LRK Sujok Massage Ring – Colour / Medium",
    code: "338",
    category: "sujok-acupressure-instruments",
    type: "Sujok Rings",
    image: img("acs-sujok-ring-colour-medium"),
    imageAlt: "Yellow Sujok ring with a soft spiky surface, LRK catalogue reference 338",
    description:
      "Sujok ring with a soft spiky surface, listed as Colour / Medium, catalogue ref. 338.",
    details: ["Catalogue model: 338"],
    keywords: ["sujok", "ring", "finger", "338"],
  },
  {
    slug: "acs-sujok-ring-ball-7-colour",
    name: "LRK Sujok Ring Ball – 7 Colour",
    code: "248",
    category: "sujok-acupressure-instruments",
    type: "Sujok Rings",
    image: img("acs-sujok-ring-ball-7-colour"),
    imageAlt: "Blue Sujok ring ball with spiky surface, LRK catalogue model 248",
    description:
      "Sujok ring ball with a multi-colour spiky surface, catalogue ref. 248.",
    details: ["Catalogue model: 248"],
    featured: true,
    keywords: ["sujok", "ball", "ring", "248"],
  },
  {
    slug: "acs-sujok-paper-tape",
    name: "LRK Sujok Paper Tape",
    code: "262",
    category: "sujok-acupressure-instruments",
    type: "Paper Tape",
    image: img("acs-sujok-paper-tape"),
    imageAlt: "Roll of Sujok paper tape, LRK catalogue model 262",
    description:
      "Roll of paper tape from the Sujok instrument range, catalogue ref. 262.",
    details: ["Catalogue model: 262"],
    keywords: ["sujok", "tape", "paper", "262"],
  },

  // ---------------------------------------------------------------- Magnetic
  {
    slug: "acu-magnetic-bed-sheet",
    name: "LRK Acu Magnetic Bed Sheet",
    code: "484",
    category: "magnetic-instruments",
    type: "Magnetic Bed Sheets",
    image: img("acu-magnetic-bed-sheet"),
    imageAlt: "Folded acu magnetic bed sheet with multi-colour grid pattern, LRK catalogue model 484",
    description:
      "Acu magnetic bed sheet with a multi-colour grid pattern, catalogue ref. 484.",
    details: ["Catalogue model: 484"],
    keywords: ["magnetic", "bed sheet", "484"],
  },
  {
    slug: "acu-magnetic-bed-sheet-deluxe",
    name: "LRK Acu Magnetic Bed Sheet – Deluxe",
    code: "510",
    category: "magnetic-instruments",
    type: "Magnetic Bed Sheets",
    image: img("acu-magnetic-bed-sheet-deluxe"),
    imageAlt: "Stack of folded acu magnetic bed sheets in blue and red, LRK catalogue model 510",
    description:
      "Acu magnetic bed sheet in the Deluxe variant, catalogue ref. 510.",
    details: ["Catalogue model: 510"],
    keywords: ["magnetic", "bed sheet", "deluxe", "510"],
  },
  {
    slug: "magnetic-back-belly-belt-551",
    name: "LRK Magnetic Back & Belly Belt – 12 Magnet",
    code: "551",
    category: "magnetic-instruments",
    type: "Magnetic Belts",
    image: img("magnetic-back-belly-belt-551"),
    imageAlt: "Blue magnetic back and belly belt with magnet array, LRK catalogue model 551",
    description:
      "Magnetic back and belly belt fitted with 12 magnets, catalogue ref. 551.",
    details: ["Catalogue model: 551", "12 magnets"],
    featured: true,
    keywords: ["magnetic", "belt", "back", "belly", "551"],
  },
  {
    slug: "magnetic-back-belly-belt-561",
    name: "LRK Magnetic Back & Belly Belt – 9 Magnet",
    code: "561",
    category: "magnetic-instruments",
    type: "Magnetic Belts",
    image: img("magnetic-back-belly-belt-561"),
    imageAlt: "Black magnetic back and belly belt with studded magnet rows, LRK catalogue model 561",
    description:
      "Magnetic back and belly belt fitted with 9 magnets, catalogue ref. 561.",
    details: ["Catalogue model: 561", "9 magnets"],
    keywords: ["magnetic", "belt", "back", "belly", "561"],
  },
  {
    slug: "magnetic-shoulder-belt",
    name: "LRK Magnetic Shoulder Belt",
    code: "214",
    category: "magnetic-instruments",
    type: "Magnetic Belts",
    image: img("magnetic-shoulder-belt"),
    imageAlt: "Blue magnetic shoulder belt with adjustable strap, LRK catalogue model 214",
    description:
      "Magnetic shoulder belt with an adjustable strap and magnet panel, catalogue ref. 214.",
    details: ["Catalogue model: 214"],
    keywords: ["magnetic", "shoulder", "belt", "214"],
  },
  {
    slug: "high-power-magnet-u-shape",
    name: "LRK High Power Magnet – 'U' Shape",
    code: "521",
    category: "magnetic-instruments",
    type: "Magnets & Stands",
    image: img("high-power-magnet-u-shape"),
    imageAlt: "High power U-shaped magnets in red and blue housings, LRK catalogue model 521",
    description:
      "High-power magnets in U-shaped red and blue housings, catalogue ref. 521.",
    details: ["Catalogue model: 521"],
    keywords: ["magnet", "high power", "u shape", "521"],
  },
  {
    slug: "magnetic-water-stand",
    name: "LRK Magnetic Water Stand",
    code: "480",
    category: "magnetic-instruments",
    type: "Magnets & Stands",
    image: img("magnetic-water-stand"),
    imageAlt: "Red multi-petal magnetic water stand, LRK catalogue model 480",
    description:
      "Magnetic water stand with a red multi-petal top, catalogue ref. 480.",
    details: ["Catalogue model: 480"],
    keywords: ["magnetic", "water stand", "480"],
  },

  // ---------------------------------------------------------------- Acupuncture
  {
    slug: "acupuncture-needles-tube-pack",
    name: "Acupuncture Needles with Tube – Pack of 100",
    code: "N-Series",
    category: "acupuncture-products",
    type: "Needles & Seeds",
    image: img("acupuncture-needles-tube-pack"),
    imageAlt: "Red box of single-use acupuncture needles with guide tubes, pack of 100",
    description:
      "Single-use acupuncture needles supplied with guide tubes in packs of 100. Sizes from the catalogue N-series are confirmed on enquiry.",
    details: ["Pack of 100 needles with tubes", "Catalogue N-series"],
    featured: true,
    keywords: ["acupuncture", "needles", "tube", "n25", "n40", "n50"],
  },
  {
    slug: "sujok-needles-hand-acupuncture",
    name: "Sujok Needles – Hand Acupuncture (Pack of 500)",
    code: "SN7",
    category: "acupuncture-products",
    type: "Needles & Seeds",
    image: img("sujok-needles-hand-acupuncture"),
    imageAlt: "Packs of Sujok hand acupuncture needles, pack of 500, LRK catalogue model SN7",
    description:
      "Sujok hand acupuncture needles in a pack of 500, catalogue ref. SN7.",
    details: ["Catalogue model: SN7", "Pack of 500 needles"],
    keywords: ["sujok", "needles", "hand acupuncture", "sn7"],
  },
  {
    slug: "ear-seed-vaccaria-plaster",
    name: "Ear Seed Vaccaria Plaster",
    code: "ES",
    category: "acupuncture-products",
    type: "Needles & Seeds",
    image: img("ear-seed-vaccaria-plaster"),
    imageAlt: "Sheet of Vaccaria ear seed plasters, LRK catalogue model ES",
    description:
      "Sheets of Vaccaria ear seed plasters for auricular application, catalogue ref. ES.",
    details: ["Catalogue model: ES"],
    keywords: ["ear seed", "vaccaria", "plaster", "auricular", "es"],
  },

  // ---------------------------------------------------------------- Electrotherapy
  {
    slug: "acupressure-stimulator-2-channel-tens",
    name: "Acupressure Stimulator – 2 Channel TENS",
    code: "280",
    category: "electrotherapy-stimulators",
    type: "TENS Units",
    image: img("acupressure-stimulator-2-channel-tens"),
    imageAlt: "Two-channel TENS acupressure stimulator with leads and pads, LRK catalogue model 280",
    description:
      "Two-channel TENS acupressure stimulator supplied with leads and pads, catalogue ref. 280.",
    details: ["Catalogue model: 280", "2-channel configuration"],
    keywords: ["tens", "stimulator", "2 channel", "280"],
  },
  {
    slug: "acs-tens-10-channel-stimulator",
    name: "LRK TENS 10 Channel Stimulator",
    code: "358",
    category: "electrotherapy-stimulators",
    type: "TENS Units",
    image: img("acs-tens-10-channel-stimulator"),
    imageAlt: "LRK TENS 10-channel tabletop stimulator unit, LRK catalogue model 358",
    description:
      "Tabletop TENS stimulator unit with a 10-channel configuration, catalogue ref. 358.",
    details: ["Catalogue model: 358", "10-channel configuration"],
    featured: true,
    keywords: ["tens", "10 channel", "stimulator", "358"],
  },
  {
    slug: "acs-tens-8-channel-stimulator",
    name: "LRK TENS 8 Channel Electro Stimulator",
    code: "409",
    category: "electrotherapy-stimulators",
    type: "TENS Units",
    image: img("acs-tens-8-channel-stimulator"),
    imageAlt: "LRK TENS 8-channel electro stimulator unit, LRK catalogue model 409",
    description:
      "Electro stimulator unit with an 8-channel configuration, catalogue ref. 409.",
    details: ["Catalogue model: 409", "8-channel configuration"],
    keywords: ["tens", "8 channel", "stimulator", "409"],
  },
  {
    slug: "acs-acupressure-stimulator-deluxe-979",
    name: "LRK Acupressure Stimulator – Deluxe 979",
    code: "260",
    category: "electrotherapy-stimulators",
    type: "TENS Units",
    image: img("acs-acupressure-stimulator-deluxe-979"),
    imageAlt: "Deluxe 979 acupressure stimulator console with control dials, LRK catalogue model 260",
    description:
      "Acupressure stimulator console in the Deluxe 979 variant, catalogue ref. 260.",
    details: ["Catalogue model: 260"],
    keywords: ["tens", "stimulator", "deluxe", "979", "260"],
  },
  {
    slug: "acs-sujok-electro-probe",
    name: "LRK Sujok Electro Probe",
    code: "290",
    category: "electrotherapy-stimulators",
    type: "Electro Probes",
    image: img("acs-sujok-electro-probe"),
    imageAlt: "Sujok electro probe control box with hand probe, LRK catalogue model 290",
    description:
      "Sujok electro probe unit with a hand-held probe and control box, catalogue ref. 290.",
    details: ["Catalogue model: 290"],
    keywords: ["sujok", "probe", "electro", "290"],
  },

  // ---------------------------------------------------------------- Physiotherapy & rehab
  {
    slug: "spine-traction-machine",
    name: "Spine Traction Machine",
    category: "physiotherapy-rehabilitation",
    type: "Rehab Equipment",
    image: img("spine-traction-machine"),
    imageAlt: "Spine traction machine with padded table and adjustable traction frame",
    description:
      "Spine traction machine with an adjustable traction frame and padded table. Model and specifications are confirmed on enquiry.",
    keywords: ["spine", "traction", "physiotherapy", "rehab"],
  },
  {
    slug: "acs-walker-chi-exerciser",
    name: "LRK Walker-Chi Exerciser",
    code: "WKG",
    category: "physiotherapy-rehabilitation",
    type: "Rehab Equipment",
    image: img("acs-walker-chi-exerciser"),
    imageAlt: "LRK Walker-Chi exerciser unit with padded top and hand controller, LRK catalogue model WKG",
    description:
      "Walker-Chi exerciser unit with a padded top and hand-held controller, catalogue ref. WKG.",
    details: ["Catalogue model: WKG"],
    keywords: ["walker", "chi", "exerciser", "wkg"],
  },
  {
    slug: "acs-muscle-stimulator",
    name: "LRK Acupressure / Acupuncture Muscle Stimulator",
    code: "449",
    category: "physiotherapy-rehabilitation",
    type: "Rehab Equipment",
    image: img("acs-muscle-stimulator"),
    imageAlt: "LRK muscle stimulator console with control knobs, LRK catalogue model 449",
    description:
      "Stimulator console listed as an acupressure / acupuncture muscle stimulator, catalogue ref. 449.",
    details: ["Catalogue model: 449"],
    keywords: ["muscle stimulator", "acupuncture", "449"],
  },

  // ---------------------------------------------------------------- Cupping
  {
    slug: "vacuum-cupping-set-6-loose",
    name: "Vacuum Cupping Set of 6 – Loose",
    code: "CL6",
    category: "cupping-hijama",
    type: "Cupping Sets",
    image: img("vacuum-cupping-set-6-loose"),
    imageAlt: "Vacuum cupping set of six loose cups with hand pump, LRK catalogue model CL6",
    description:
      "Loose vacuum cupping set of six cups with a hand pump, catalogue ref. CL6.",
    details: ["Catalogue model: CL6", "Set of 6 cups with hand pump"],
    featured: true,
    keywords: ["cupping", "hijama", "vacuum", "6", "cl6"],
  },
  {
    slug: "vacuum-cupping-set-12-rotary",
    name: "Vacuum Cupping Set of 12 – Rotary",
    code: "CR12",
    category: "cupping-hijama",
    type: "Cupping Sets",
    image: img("vacuum-cupping-set-12-rotary"),
    imageAlt: "Rotary vacuum cupping set of twelve cups in a box, LRK catalogue model CR12",
    description:
      "Rotary vacuum cupping set of 12 cups in a boxed kit, catalogue ref. CR12.",
    details: ["Catalogue model: CR12", "Set of 12 cups"],
    keywords: ["cupping", "hijama", "rotary", "12", "cr12"],
  },
  {
    slug: "vacuum-cupping-set-24-economy",
    name: "Vacuum Cupping Set of 24 – Economy",
    code: "CE24",
    category: "cupping-hijama",
    type: "Cupping Sets",
    image: img("vacuum-cupping-set-24-economy"),
    imageAlt: "Economy vacuum cupping set of twenty-four cups, LRK catalogue model CE24",
    description:
      "Economy vacuum cupping set of 24 cups in a boxed kit, catalogue ref. CE24.",
    details: ["Catalogue model: CE24", "Set of 24 cups"],
    keywords: ["cupping", "hijama", "24", "ce24"],
  },
  {
    slug: "vacuum-cupping-set-24-guasha-oil",
    name: "Vacuum Cupping Set of 24 with Guasha & Oil",
    code: "CB24",
    category: "cupping-hijama",
    type: "Cupping Sets",
    image: img("vacuum-cupping-set-24-guasha-oil"),
    imageAlt: "Vacuum cupping set of twenty-four cups supplied with Guasha and oil, LRK catalogue model CB24",
    description:
      "Vacuum cupping set of 24 cups supplied with Guasha and oil, catalogue ref. CB24.",
    details: ["Catalogue model: CB24", "Set of 24 cups", "Includes Guasha and oil"],
    keywords: ["cupping", "hijama", "guasha", "oil", "24", "cb24"],
  },
  {
    slug: "cupping-digital-meridian-machine",
    name: "Cupping Digital Meridian Machine",
    code: "CDM",
    category: "cupping-hijama",
    type: "Cupping Accessories",
    image: img("cupping-digital-meridian-machine"),
    imageAlt: "Digital cupping meridian machine with control unit and cups, LRK catalogue model CDM",
    description:
      "Digital cupping and meridian machine with a control unit and cups, catalogue ref. CDM.",
    details: ["Catalogue model: CDM"],
    keywords: ["cupping", "digital", "meridian", "cdm"],
  },

  // ---------------------------------------------------------------- Massage
  {
    slug: "acs-multiplex-massager-pyramidal",
    name: "LRK Multiplex Massager – Pyramidal",
    code: "115",
    category: "massage-equipment",
    type: "Hand Massagers",
    image: img("acs-multiplex-massager-pyramidal"),
    imageAlt: "Yellow LRK Multiplex pyramidal hand massager with roller heads, LRK catalogue model 115",
    description:
      "Multiplex hand massager with pyramidal roller heads, catalogue ref. 115.",
    details: ["Catalogue model: 115"],
    keywords: ["massager", "multiplex", "pyramidal", "115"],
  },
  {
    slug: "acs-multiplex-massager-soft-pointed",
    name: "LRK Multiplex Massager – Soft Pointed",
    code: "117",
    category: "massage-equipment",
    type: "Hand Massagers",
    image: img("acs-multiplex-massager-soft-pointed"),
    imageAlt: "Yellow LRK Multiplex soft-pointed hand massager, LRK catalogue model 117",
    description:
      "Multiplex hand massager with soft pointed heads, catalogue ref. 117.",
    details: ["Catalogue model: 117"],
    keywords: ["massager", "multiplex", "soft pointed", "117"],
  },
  {
    slug: "acs-body-relief-massager",
    name: "LRK Body Relief Massager",
    code: "174",
    category: "massage-equipment",
    type: "Hand Massagers",
    image: img("acs-body-relief-massager"),
    imageAlt: "Pink hand-held LRK body relief massager with attachments, LRK catalogue model 174",
    description:
      "Hand-held body relief massager with a compact motor unit, catalogue ref. 174.",
    details: ["Catalogue model: 174"],
    keywords: ["massager", "body relief", "handheld", "174"],
  },
  {
    slug: "cordless-neck-shoulder-massager",
    name: "Cordless Neck & Shoulder Massager",
    category: "massage-equipment",
    type: "Neck & Body Massagers",
    image: img("cordless-neck-shoulder-massager"),
    imageAlt: "Black cordless neck and shoulder massager with padded U-shaped body",
    description:
      "Cordless neck and shoulder massager with a padded U-shaped body and built-in controls. Model details are confirmed on enquiry.",
    featured: true,
    keywords: ["neck massager", "shoulder massager", "cordless", "massager"],
  },
  {
    slug: "percussion-massage-gun",
    name: "Percussion Massage Gun",
    category: "massage-equipment",
    type: "Neck & Body Massagers",
    image: img("percussion-massage-gun"),
    imageAlt: "Teal percussion massage gun with interchangeable attachment heads",
    description:
      "Percussion massage gun supplied with interchangeable attachment heads. Model and accessories are confirmed on enquiry.",
    keywords: ["massage gun", "percussion", "fascia gun", "massager"],
  },

  // ---------------------------------------------------------------- Yoga & naturopathy
  {
    slug: "acs-nose-cleaner-neti-pot",
    name: "LRK Nose Cleaner / Neti Pot",
    code: "NC",
    category: "yoga-naturopathy",
    type: "Neti Pots & Steam",
    image: img("acs-nose-cleaner-neti-pot"),
    imageAlt: "Neti pot nose cleaner with side handle and its box, LRK catalogue model NC",
    description:
      "Nose cleaner / neti pot with a side handle, catalogue ref. NC.",
    details: ["Catalogue model: NC"],
    keywords: ["neti pot", "jal neti", "nose cleaner", "nc"],
  },
  {
    slug: "acs-portable-steam-sauna",
    name: "LRK Portable Steam Sauna",
    code: "SBP",
    category: "yoga-naturopathy",
    type: "Neti Pots & Steam",
    image: img("acs-portable-steam-sauna"),
    imageAlt: "Portable steam sauna chair-style enclosure, LRK catalogue model SBP",
    description:
      "Portable steam sauna with a chair-style enclosure, catalogue ref. SBP.",
    details: ["Catalogue model: SBP"],
    keywords: ["steam sauna", "portable", "steam bath", "sbp"],
  },
  {
    slug: "acs-yoga-rope-exerciser",
    name: "LRK Yoga Rope Exerciser",
    code: "578",
    category: "yoga-naturopathy",
    type: "Hand & Yoga Tools",
    image: img("acs-yoga-rope-exerciser"),
    imageAlt: "Yoga rope exerciser with pulley block and two handles, LRK catalogue model 578",
    description:
      "Yoga rope exerciser with a pulley block and two handles, catalogue ref. 578.",
    details: ["Catalogue model: 578"],
    keywords: ["yoga", "rope", "exerciser", "578"],
  },
  {
    slug: "acs-hand-grip-deluxe",
    name: "LRK Hand Grip – Deluxe",
    code: "171",
    category: "yoga-naturopathy",
    type: "Hand & Yoga Tools",
    image: img("acs-hand-grip-deluxe"),
    imageAlt: "Red spring-loaded LRK hand grip exerciser, Deluxe variant, LRK catalogue model 171",
    description:
      "Spring-loaded hand grip exerciser in the Deluxe variant, catalogue ref. 171.",
    details: ["Catalogue model: 171"],
    keywords: ["hand grip", "gripper", "exerciser", "171"],
  },

  // ---------------------------------------------------------------- Pyramid & Vaastu
  {
    slug: "acs-pyramid-set-white-8",
    name: "LRK Pyramid Set – White 8\"",
    code: "271",
    category: "pyramid-vaastu",
    type: "Pyramids & Yantras",
    image: img("acs-pyramid-set-white-8"),
    imageAlt: "White multi-tier pyramid set, LRK catalogue model 271",
    description: "White pyramid set, 8-inch, catalogue ref. 271.",
    details: ["Catalogue model: 271", "8-inch pyramid set"],
    keywords: ["pyramid", "set", "white", "271"],
  },
  {
    slug: "acs-labham-swastik",
    name: "LRK Labham Swastik – 7.5\" × 7.5\"",
    code: "208",
    category: "pyramid-vaastu",
    type: "Pyramids & Yantras",
    image: img("acs-labham-swastik"),
    imageAlt: "Red Labham Swastik yantra with raised pyramid studs, LRK catalogue model 208",
    description:
      "Labham Swastik yantra with raised pyramid studs, 7.5 × 7.5 inch, catalogue ref. 208.",
    details: ["Catalogue model: 208", "7.5 × 7.5 inch"],
    keywords: ["swastik", "yantra", "labham", "208"],
  },
  {
    slug: "acs-pyramid-navgrah-set",
    name: "LRK Pyramid Navgrah Set – Square Plate",
    code: "629",
    category: "pyramid-vaastu",
    type: "Pyramids & Yantras",
    image: img("acs-pyramid-navgrah-set"),
    imageAlt: "Navgrah pyramid set with nine coloured square plates, LRK catalogue model 629",
    description:
      "Navgrah pyramid set with a nine-colour square plate, catalogue ref. 629.",
    details: ["Catalogue model: 629"],
    keywords: ["navgrah", "pyramid", "yantra", "629"],
  },
  {
    slug: "acs-bagua-outside",
    name: "LRK Bagua – for Outside Use",
    code: "163",
    category: "pyramid-vaastu",
    type: "Bagua & Plates",
    image: img("acs-bagua-outside"),
    imageAlt: "Octagonal Bagua plate with mirror centre for outside use, LRK catalogue model 163",
    description:
      "Octagonal Bagua plate with a mirror centre, listed for outside use, catalogue ref. 163.",
    details: ["Catalogue model: 163"],
    keywords: ["bagua", "vastu", "plate", "163"],
  },
  {
    slug: "acs-shubham-om",
    name: "LRK Shubham Om – 9\" × 9\"",
    code: "373",
    category: "pyramid-vaastu",
    type: "Pyramids & Yantras",
    image: img("acs-shubham-om"),
    imageAlt: "Red and gold circular Om yantra, LRK catalogue model 373",
    description: "Shubham Om yantra, 9 × 9 inch, catalogue ref. 373.",
    details: ["Catalogue model: 373", "9 × 9 inch"],
    keywords: ["om", "shubham", "yantra", "373"],
  },

  // ---------------------------------------------------------------- Guasha
  {
    slug: "cupping-scrapping-oil-board",
    name: "Cupping Scrapping Oil & Guasha Board",
    code: "OB",
    category: "guasha-moxa-tools",
    type: "Guasha Boards",
    image: img("cupping-scrapping-oil-board"),
    imageAlt: "Guasha scraping board with cupping oil set, LRK catalogue model OB",
    description:
      "Scraping oil supplied with a Guasha board, catalogue ref. OB.",
    details: ["Catalogue model: OB"],
    keywords: ["guasha", "scraping", "oil", "board", "ob"],
  },

  // ---------------------------------------------------------------- Anatomy models & charts
  {
    slug: "human-body-acupuncture-model",
    name: "Human Body Acupuncture Model",
    code: "B48",
    category: "anatomy-models-charts",
    type: "Acupuncture Models",
    image: img("human-body-acupuncture-model"),
    imageAlt: "Full-body human acupuncture model showing meridian lines, LRK catalogue model B48",
    description:
      "Full-body acupuncture model marked with meridian lines, catalogue ref. B48.",
    details: ["Catalogue model: B48"],
    keywords: ["model", "human body", "acupuncture", "b48"],
  },
  {
    slug: "ear-acupuncture-model",
    name: "Ear Acupuncture Model",
    code: "AME",
    category: "anatomy-models-charts",
    type: "Acupuncture Models",
    image: img("ear-acupuncture-model"),
    imageAlt: "Ear acupuncture model marked with auricular points, LRK catalogue model AME",
    description:
      "Ear model marked with auricular acupuncture points, catalogue ref. AME.",
    details: ["Catalogue model: AME"],
    keywords: ["ear", "model", "auricular", "ame"],
  },
  {
    slug: "sujok-byol-meridian-chart",
    name: "Sujok Byol Meridian Chart",
    code: "351",
    category: "anatomy-models-charts",
    type: "Charts",
    image: img("sujok-byol-meridian-chart"),
    imageAlt: "Sujok Byol meridian educational wall chart, LRK catalogue model 351",
    description:
      "Sujok Byol meridian educational wall chart, catalogue ref. 351.",
    details: ["Catalogue model: 351"],
    keywords: ["chart", "sujok", "meridian", "351"],
  },
  {
    slug: "reflexology-chart-foot-hand",
    name: "Reflexology Chart – Foot & Hand",
    code: "133",
    category: "anatomy-models-charts",
    type: "Charts",
    image: img("reflexology-chart-foot-hand"),
    imageAlt: "Foot and hand reflexology educational wall chart, LRK catalogue model 133",
    description:
      "Foot and hand reflexology educational wall chart, catalogue ref. 133.",
    details: ["Catalogue model: 133"],
    keywords: ["chart", "reflexology", "foot", "hand", "133"],
  },
  {
    slug: "acupuncture-points-chart-meridians",
    name: "Acupuncture Points Chart – Meridians (Set of 3)",
    code: "353",
    category: "anatomy-models-charts",
    type: "Charts",
    image: img("acupuncture-points-chart-meridians"),
    imageAlt: "Set of three acupuncture point and meridian educational charts, LRK catalogue model 353",
    description:
      "Set of three acupuncture point and meridian educational charts, catalogue ref. 353.",
    details: ["Catalogue model: 353", "Set of 3 charts"],
    keywords: ["chart", "acupuncture", "meridian", "353"],
  },

  // ---------------------------------------------------------------- Books
  {
    slug: "sujok-therapy-book",
    name: "Sujok Therapy Book",
    category: "books-publications",
    type: "Books",
    image: img("sujok-therapy-book"),
    imageAlt: "Sujok Therapy reference book cover, LRK books publication",
    description:
      "Sujok Therapy reference book from the LRK books publication range.",
    keywords: ["book", "sujok therapy", "publication"],
  },
  {
    slug: "magnetic-therapy-instruments-book",
    name: "Magnetic Therapy – LRK Instruments Book",
    code: "450",
    category: "books-publications",
    type: "Books",
    image: img("magnetic-therapy-instruments-book"),
    imageAlt: "Magnetic Therapy LRK Instruments book cover, LRK catalogue model 450",
    description:
      "Magnetic Therapy – LRK Instruments Book, catalogue ref. 450.",
    details: ["Catalogue model: 450"],
    keywords: ["book", "magnetic therapy", "instruments", "450"],
  },
  {
    slug: "acs-instruments-book",
    name: "LRK Instruments Book",
    code: "177",
    category: "books-publications",
    type: "Books",
    image: img("acs-instruments-book"),
    imageAlt: "LRK Instruments Book cover, LRK catalogue model 177",
    description:
      "LRK Instruments Book covering the instrument range, catalogue ref. 177.",
    details: ["Catalogue model: 177"],
    keywords: ["book", "instruments", "177"],
  },
];

export const productBySlug: Record<string, Product> = Object.fromEntries(
  products.map((p) => [p.slug, p]),
);

export function getProduct(slug: string): Product | undefined {
  return productBySlug[slug];
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.category === categorySlug);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

/** Hero mosaic — six real catalogue products, in display order. */
export const heroProductSlugs = [
  "acupressure-mat-i-super-copper",
  "acupressure-slipper-unisex",
  "acs-sujok-ring-ball-7-colour",
  "magnetic-back-belly-belt-551",
  "acs-tens-10-channel-stimulator",
  "vacuum-cupping-set-6-loose",
] as const;

export const heroTileCaptions: Record<(typeof heroProductSlugs)[number], string> = {
  "acupressure-mat-i-super-copper": "Acupressure mat",
  "acupressure-slipper-unisex": "Acupressure slippers",
  "acs-sujok-ring-ball-7-colour": "Sujok ring ball",
  "magnetic-back-belly-belt-551": "Magnetic belt",
  "acs-tens-10-channel-stimulator": "TENS stimulator",
  "vacuum-cupping-set-6-loose": "Cupping set",
};

export const productCount = products.length;
