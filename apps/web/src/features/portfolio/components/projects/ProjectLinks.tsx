import { ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { Link } from 'react-router-dom';

import type {
  PortfolioProject,
} from '../../types/portfolio.types';

interface Props {
  project: PortfolioProject;
  onNavigate?: () => void;
}

export default function ProjectLinks({
  project,
  onNavigate,
}: Props) {
  return (
    <>
      {project.demoUrl && (
        project.demoUrl.startsWith('/') ? (
          <Link
            to={project.demoUrl}
            onClick={onNavigate}
            className="pf-button pf-button-outline"
          >
            Live Demo
            <ArrowUpRight size={15} />
          </Link>
        ) : (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pf-button pf-button-outline"
          >
            Live Demo
            <ArrowUpRight size={15} />
          </a>
        )
      )}

      {project.sourceUrl && (
        <a
          href={project.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pf-button pf-button-outline"
        >
          <SiGithub size={15} />
          Source
        </a>
      )}
    </>
  );
}