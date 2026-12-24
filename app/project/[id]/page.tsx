import type { Metadata } from "next";
import ProjectView from "@/features/project/ProjectView";
import { readPublicProject } from "@/lib/server-project";

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await readPublicProject(decodeURIComponent(params.id));
  if (!project) return { title: "Project" };
  const description = project.description?.slice(0, 160);
  const images = project.cover_image_url ? [project.cover_image_url] : undefined;
  return {
    title: project.title,
    description,
    openGraph: { title: project.title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary" },
  };
}

export default function Page({ params }: Props) {
  return <ProjectView id={decodeURIComponent(params.id)} />;
}
