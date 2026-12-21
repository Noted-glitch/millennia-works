import type { Project } from "@/lib/types";
import { CONCEPT_IMAGES } from "@/lib/concept-images";

// Original concept work created by Millennia Works to show range.
// These entries are labelled as concept samples everywhere they appear.
export const CONCEPT_PROJECTS: Project[] = [
  {
    id: "concept-book-cover-range",
    slug: "concept-book-cover-range",
    title: "Concept Book Cover Range",
    category: "Publishing & Books",
    description: "Original concept covers across business, self improvement, finance, workbook, memoir and thriller titles, created by Millennia Works to show genre signal, bold type and thumbnail clarity. Concept work, not client work.",
    imageUrl: CONCEPT_IMAGES.clarityGig,
    galleryImageUrls: [
      CONCEPT_IMAGES.clarityGig,
      CONCEPT_IMAGES.deepFocusGig,
      CONCEPT_IMAGES.quietCompoundGig,
      CONCEPT_IMAGES.resetGig,
      CONCEPT_IMAGES.riverGig,
      CONCEPT_IMAGES.signalGig,
      CONCEPT_IMAGES.clarityFlat,
      CONCEPT_IMAGES.signalFlat,
    ],
    client: "Millennia Works concept samples",
    year: "2026",
    projectUrl: "",
    featured: true,
    order: -2,
  },
  {
    id: "proofreading-editing-formatting-concept-samples",
    slug: "proofreading-editing-formatting-concept-samples",
    title: "Proofreading Editing and Formatting Concept Samples",
    category: "Publishing & Books",
    description: "Three original concept manuscripts showing proofreading, editing and interior formatting across business, memoir and fiction titles, with tracked changes and polished interior pages. Concept work, not client work.",
    imageUrl: CONCEPT_IMAGES.leadGig,
    galleryImageUrls: [
      CONCEPT_IMAGES.leadGig,
      CONCEPT_IMAGES.leadTracked,
      CONCEPT_IMAGES.graceGig,
      CONCEPT_IMAGES.graceTracked,
      CONCEPT_IMAGES.kissGig,
      CONCEPT_IMAGES.kissInterior,
      CONCEPT_IMAGES.leadInterior,
    ],
    client: "Millennia Works concept samples",
    year: "2026",
    projectUrl: "",
    featured: true,
    order: -1,
  },
];
