import { useState } from 'react';

import { PROJECTS } from '../../config/projects.config';

import type {
  PortfolioProject,
} from '../../types/portfolio.types';

import SectionHeading from '../shared/SectionHeading';
import ProjectCard from '../projects/ProjectCard';
import ProjectDetailModal from '../projects/ProjectDetailModal';

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);

  function handleViewDetails(
    project: PortfolioProject,
  ) {
    setSelectedProject(project);
  }

  function handleCloseDetails() {
    setSelectedProject(null);
  }

  return (
    <section id="projects" className="pf-section">
      <SectionHeading
        eyebrow="Selected Work"
        title="Featured Projects"
        description="A selection of projects showcasing my technical expertise, professional contributions, and software development experience."
      />

      <div
        className="
          grid gap-5
          md:grid-cols-2 lg:grid-cols-3
        "
      >
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onViewDetails={handleViewDetails}
          />
        ))}
      </div>

      {selectedProject && (
        <ProjectDetailModal
          key={selectedProject.id}
          project={selectedProject}
          onClose={handleCloseDetails}
        />
      )}
    </section>
  );
}