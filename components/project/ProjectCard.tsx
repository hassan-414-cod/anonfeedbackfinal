import Link from "next/link";
import { EyeOff, Heart, MessageSquare } from "lucide-react";
import Avatar from "@/components/person/Avatar";
import { timeAgo } from "@/lib/format";
import { displayName, handleOf, isAnonymous, roleLine } from "@/lib/person";
import type { Project } from "@/types";
import { CategoryBadge, CoverBadges } from "./ProjectBadges";
import ProjectCover from "./ProjectCover";

export default function ProjectCard({ project }: { project: Project }) {
  const owner = project.owner || { anonymous_handle: project.owner_handle };
  const role = roleLine(owner) || owner.field;
  return (
    <Link href={`/project/${project.id}`} className="group card overflow-hidden flex flex-col hover:border-acid/60 hover:-translate-y-0.5 transition-all">
      <div className="relative">
        <ProjectCover project={project} className="h-44" />
        <CoverBadges project={project} />
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2 mb-3">
          <CategoryBadge category={project.category} />
          <span className="mono text-[10px] text-fog shrink-0">{timeAgo(project.created_at)}</span>
        </div>
        <h3 className="text-lg font-bold leading-snug line-clamp-1 group-hover:text-acid transition-colors">{project.title}</h3>
        <p className="text-sm text-fog line-clamp-2 mt-1 flex-grow">{project.description}</p>
        <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-line">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar handle={handleOf(owner)} size={26} />
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold flex items-center gap-1">
                <span className="truncate">{displayName(owner)}</span>
                {isAnonymous(owner) && <EyeOff className="w-3 h-3 text-fog shrink-0" aria-label="Anonymous" />}
              </div>
              {role && <div className="text-[11px] text-fog truncate">{role}</div>}
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-fog shrink-0">
            <span className="flex items-center gap-1 text-pink-300" title="Likes">
              <Heart className="w-3.5 h-3.5" aria-hidden /> <span className="sr-only">Likes:</span> {project.upvotes || 0}
            </span>
            <span className="flex items-center gap-1" title="Comments">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden /> <span className="sr-only">Comments:</span> {project.feedback_count || 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/** The grid every list of projects uses. */
export function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}
