"use client";

import { useReducedMotion } from "framer-motion";
import type { Project } from "@/lib/types";

interface ProjectMediaProps {
  project: Pick<Project, "title" | "imageUrl" | "videoUrl" | "videoPosterUrl">;
  className?: string;
  eager?: boolean;
}

/**
 * Portfolio card and detail media.
 *
 * A short hosted loop autoplays silently when videoUrl is set. Reduced motion
 * visitors, and projects without a loop, get the poster or project image.
 */
export function ProjectMedia({ project, className = "", eager = false }: ProjectMediaProps) {
  const reduceMotion = useReducedMotion();
  const posterUrl = project.videoPosterUrl || project.imageUrl;

  if (project.videoUrl && !reduceMotion) {
    return (
      <video
        src={project.videoUrl}
        poster={posterUrl || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={`${project.title} portfolio video`}
        className={className}
      />
    );
  }

  if (!posterUrl) return null;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={posterUrl}
      alt={project.title}
      loading={eager ? "eager" : "lazy"}
      className={className}
    />
  );
}
