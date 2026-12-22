import { getAdminDb } from "@/lib/firebase-admin";
import { slugify } from "@/lib/slug";
import { CONCEPT_PROJECTS } from "@/lib/concept-projects";
import type { Project } from "@/lib/types";

export async function getAllProjectsServer(): Promise<Project[]> {
  const db = getAdminDb();
  if (!db) return CONCEPT_PROJECTS;
  try {
    const snapshot = await db.collection("projects").orderBy("order", "asc").get();
    const projects = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Project[];
    const conceptSlugs = new Set(CONCEPT_PROJECTS.map((project) => project.slug));
    return [...CONCEPT_PROJECTS, ...projects.filter((project) => !conceptSlugs.has(project.slug))];
  } catch (err) {
    console.error("getAllProjectsServer failed —", err);
    return [];
  }
}

/**
 * Server-side slug lookup — stored slug first, then title fallback.
 */
export async function getProjectBySlugServer(slug: string): Promise<Project | null> {
  // Concept samples live in code rather than the CMS, so check them
  // first. This keeps detail page metadata in step with page content.
  const concept = CONCEPT_PROJECTS.find((project) => project.slug === slug);
  if (concept) return concept;
  const db = getAdminDb();
  if (!db) return null;
  try {
    // 1. Stored slug field.
    const snap = await db.collection("projects").where("slug", "==", slug).limit(1).get();
    if (!snap.empty) {
      return { id: snap.docs[0].id, ...snap.docs[0].data() } as Project;
    }
    // 2. Title-derived fallback for legacy projects.
    const all = await getAllProjectsServer();
    return all.find((p) => slugify(p.title) === slug) ?? null;
  } catch (err) {
    console.error("getProjectBySlugServer failed —", err);
    return null;
  }
}
