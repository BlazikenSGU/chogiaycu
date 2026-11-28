import {
  FolderCode,
  ArrowRight,
} from 'lucide-react';

import type {
  PortfolioProject,
} from '../../types/portfolio.types';

import PortfolioCard from '../shared/PortfolioCard';
import ProjectLinks from './ProjectLinks';

interface Props {
  project: PortfolioProject;
  onViewDetails: (project: PortfolioProject) => void;
}

export default function ProjectCard({
  project,
  onViewDetails,
}: Props) {
  return (
    <PortfolioCard
      className="group flex h-full flex-col overflow-hidden"
    >
      {/* Project Thumbnail */}
      <div
        className="
          pf-muted flex aspect-video
          items-center justify-center
          overflow-hidden
        "
      >
        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={project.name}
            loading="lazy"
            decoding="async"
            className="
              h-full w-full object-cover
              transition duration-300
              group-hover:scale-105
            "
          />
        ) : (
          <FolderCode
            size={56}
            strokeWidth={1}
            className="pf-text-muted"
          />
        )}
      </div>

      {/* Project Content */}
      <div className="flex flex-1 flex-col p-5">
        <p className="pf-text-muted text-xs">
          {project.category}
        </p>

        <h3 className="mt-2 text-lg font-semibold">
          {project.name}
        </h3>

        <p className="pf-text-muted mt-3 text-sm leading-6">
          {project.description}
        </p>

        {/* Technology Stack */}
        <div className="my-5 flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span key={tech} className="pf-badge">
              {tech}
            </span>
          ))}
        </div>

        {/* Project Actions */}
        <div className="mt-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(project)}
            className="pf-button pf-button-primary"
            aria-haspopup="dialog"
          >
            View Details
            <ArrowRight size={15} />
          </button>

          <ProjectLinks project={project} />
        </div>
      </div>
    </PortfolioCard>
  );
}