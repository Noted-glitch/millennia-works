import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  limit,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { BlogPost } from "@/lib/types";

const COLLECTION = "posts";

// Published CMS test entry. Keep it out of public surfaces until it is
// unpublished or deleted in the admin.
const EXCLUDED_PUBLIC_SLUGS = new Set(["the-best-it-can-be"]);

export async function getAllPosts(): Promise<BlogPost[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as BlogPost[];
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const q = query(collection(db, COLLECTION), where("status", "==", "published"));
  const snapshot = await getDocs(q);
  const posts = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as BlogPost[];
  return posts
    .filter((post) => !EXCLUDED_PUBLIC_SLUGS.has(post.slug))
    .sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));
}

export async function getPostBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<BlogPost | null> {
  if (!options.includeDrafts && EXCLUDED_PUBLIC_SLUGS.has(slug)) return null;
  // Public reads must constrain status as well as slug. A slug only query can
  // match drafts, so Firestore security rules may reject the whole list query
  // even when the matching post is published. That made article pages show
  // Post not found while the index, which filters by status, loaded fine.
  const constraints = options.includeDrafts
    ? [where("slug", "==", slug), limit(1)]
    : [where("slug", "==", slug), where("status", "==", "published"), limit(1)];
  const q = query(collection(db, COLLECTION), ...constraints);
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const post = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as BlogPost;
  if (post.status === "draft" && !options.includeDrafts) return null;
  return post;
}

export async function createPost(
  post: Omit<BlogPost, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const now = Timestamp.now().toMillis();
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...post,
    publishedAt: post.status === "published" ? (post.publishedAt || now) : null,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function updatePost(id: string, updates: Partial<BlogPost>, currentStatus?: BlogPost["status"], currentPublishedAt?: number): Promise<void> {
  const docRef = doc(db, COLLECTION, id);
  const patch: Partial<BlogPost> & { updatedAt: number; publishedAt?: number } = {
    ...updates,
    updatedAt: Timestamp.now().toMillis(),
  };
  if (updates.status === "published" && currentStatus !== "published" && !currentPublishedAt) {
    patch.publishedAt = Timestamp.now().toMillis();
  }
  await updateDoc(docRef, patch);
}

export async function deletePost(id: string): Promise<void> {
  const docRef = doc(db, COLLECTION, id);
  await deleteDoc(docRef);
}
