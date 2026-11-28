import {
  useEffect,
  useId,
  useRef,
} from 'react';

import {
  X,
  Info,
  Layers,
  UserRound,
  Building2,
  CalendarDays,
  BriefcaseBusiness,
  ListChecks,
  Wrench,
  Trophy,
  Images,
  Zap,
  CheckCircle2,
} from 'lucide-react';

import type {
  PortfolioProject,
} from '../../types/portfolio.types';

import ProjectDetailSection from './ProjectDetailSection';
import ProjectLinks from './ProjectLinks';

interface Props {
  project: PortfolioProject;
  onClose: () => void;
}

export default function ProjectDetailModal({
  project,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const detail = project.detail;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="pf-project-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="pf-project-dialog-layout">

        {/* Modal Header */}
        <header
          className="
            pf-border flex shrink-0
            items-start justify-between
            gap-4 border-b p-5 sm:p-6
          "
        >
          <div className="min-w-0">
            <span className="pf-badge">
              Project Case Study
            </span>

            <h2
              id={titleId}
              className="
                mt-3 text-xl font-bold
                tracking-tight sm:text-2xl
              "
            >
              {project.name}
            </h2>

            <p className="pf-text-muted mt-1 text-sm">
              {project.category}
            </p>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close project details"
            className="
              pf-border flex h-9 w-9
              shrink-0 items-center
              justify-center rounded-lg border
            "
          >
            <X size={20} />
          </button>
        </header>

        {/* Scrollable Modal Body */}
        <div
          className="
            min-h-0 flex-1 space-y-8
            overflow-y-auto p-5 sm:p-6
          "
        >
          {/* Project Cover */}
          {project.imageUrl && (
            <div
              className="
                pf-border pf-muted
                overflow-hidden rounded-xl border
              "
            >
              <img
                src={project.imageUrl}
                alt={`${project.name} screenshot`}
                className="
                  max-h-96 w-full object-contain
                "
              />
            </div>
          )}

          {/* Project Information */}
          {detail && (
            <div className="grid gap-3 sm:grid-cols-2">

              <div className="pf-card p-4">
                <div
                  className="
                    pf-text-muted flex
                    items-center gap-2 text-xs
                  "
                >
                  <UserRound size={16} />
                  My Role
                </div>

                <p className="mt-2 text-sm font-semibold">
                  {detail.role}
                </p>
              </div>

              {detail.organization && (
                <div className="pf-card p-4">
                  <div
                    className="
                      pf-text-muted flex
                      items-center gap-2 text-xs
                    "
                  >
                    <Building2 size={16} />
                    Organization
                  </div>

                  <p className="mt-2 text-sm font-semibold">
                    {detail.organization}
                  </p>
                </div>
              )}

              <div className="pf-card p-4">
                <div
                  className="
                    pf-text-muted flex
                    items-center gap-2 text-xs
                  "
                >
                  <BriefcaseBusiness size={16} />
                  Project Type
                </div>

                <p className="mt-2 text-sm font-semibold">
                  {detail.projectType === 'professional'
                    ? 'Professional Project'
                    : 'Personal Project'}
                </p>
              </div>

              {detail.period && (
                <div className="pf-card p-4">
                  <div
                    className="
                      pf-text-muted flex
                      items-center gap-2 text-xs
                    "
                  >
                    <CalendarDays size={16} />
                    Period
                  </div>

                  <p className="mt-2 text-sm font-semibold">
                    {detail.period}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Project Overview */}
          <ProjectDetailSection
            title="Project Overview"
            icon={Info}
          >
            <p className="pf-text-muted text-sm leading-7">
              {detail?.overview ?? project.description}
            </p>
          </ProjectDetailSection>

          {/* Performance Metrics */}
          {!!detail?.metrics?.length && (
            <ProjectDetailSection
              title="Performance Highlights"
              icon={Zap}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {detail.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="pf-card p-5"
                  >
                    <p className="text-3xl font-bold">
                      {metric.value}
                    </p>

                    <p className="mt-2 text-sm font-semibold">
                      {metric.label}
                    </p>

                    {metric.description && (
                      <p className="pf-text-muted mt-1 text-xs">
                        {metric.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </ProjectDetailSection>
          )}

          {/* Key Features */}
          {!!detail?.features.length && (
            <ProjectDetailSection
              title="Key Features"
              icon={Layers}
            >
              <ul className="grid gap-3 sm:grid-cols-2">
                {detail.features.map((feature) => (
                  <li
                    key={feature}
                    className="
                      pf-card flex items-center
                      gap-3 p-3 text-sm
                    "
                  >
                    <CheckCircle2
                      size={17}
                      className="pf-text-muted shrink-0"
                    />

                    {feature}
                  </li>
                ))}
              </ul>
            </ProjectDetailSection>
          )}

          {/* My Responsibilities */}
          {!!detail?.responsibilities.length && (
            <ProjectDetailSection
              title="My Responsibilities"
              icon={ListChecks}
            >
              <ul className="space-y-3">
                {detail.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle2
                      size={17}
                      className="
                        pf-text-muted mt-0.5 shrink-0
                      "
                    />

                    <span
                      className="
                        pf-text-muted text-sm leading-6
                      "
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </ProjectDetailSection>
          )}

          {/* Technical Challenges */}
          {!!detail?.challenges?.length && (
            <ProjectDetailSection
              title="Technical Challenges & Solutions"
              icon={Wrench}
            >
              <div className="space-y-4">
                {detail.challenges.map((challenge) => (
                  <div
                    key={challenge.title}
                    className="pf-card space-y-4 p-5"
                  >
                    <h4 className="font-semibold">
                      {challenge.title}
                    </h4>

                    <div>
                      <p className="text-xs font-semibold uppercase">
                        Challenge
                      </p>

                      <p
                        className="
                          pf-text-muted mt-1
                          text-sm leading-6
                        "
                      >
                        {challenge.problem}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase">
                        Solution
                      </p>

                      <p
                        className="
                          pf-text-muted mt-1
                          text-sm leading-6
                        "
                      >
                        {challenge.solution}
                      </p>
                    </div>

                    {challenge.result && (
                      <div className="pf-muted rounded-lg p-3">
                        <p className="text-xs font-semibold uppercase">
                          Result
                        </p>

                        <p className="mt-1 text-sm leading-6">
                          {challenge.result}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ProjectDetailSection>
          )}

          {/* Key Achievements */}
          {!!detail?.achievements?.length && (
            <ProjectDetailSection
              title="Key Achievements"
              icon={Trophy}
            >
              <ul className="space-y-3">
                {detail.achievements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3"
                  >
                    <Trophy
                      size={17}
                      className="pf-text-muted mt-0.5 shrink-0"
                    />

                    <span className="text-sm leading-6">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </ProjectDetailSection>
          )}

          {/* Technology Stack */}
          <ProjectDetailSection
            title="Technology Stack"
            icon={Layers}
          >
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span key={tech} className="pf-badge">
                  {tech}
                </span>
              ))}
            </div>
          </ProjectDetailSection>

          {/* Project Gallery */}
          {!!detail?.gallery?.length && (
            <ProjectDetailSection
              title="Project Gallery"
              icon={Images}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {detail.gallery.map((image, index) => (
                  <div
                    key={image}
                    className="
                      pf-border pf-muted
                      overflow-hidden rounded-xl border
                    "
                  >
                    <img
                      src={image}
                      alt={`${project.name} screenshot ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="
                        aspect-video w-full object-contain
                      "
                    />
                  </div>
                ))}
              </div>
            </ProjectDetailSection>
          )}
        </div>

        {/* Modal Footer */}
        <footer
          className="
            pf-border flex shrink-0 flex-wrap
            items-center justify-between
            gap-3 border-t p-4 sm:px-6
          "
        >
          <div className="flex flex-wrap gap-2">
            <ProjectLinks
              project={project}
              onNavigate={onClose}
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="pf-button pf-button-primary"
          >
            Close
          </button>
        </footer>
      </div>
    </dialog>
  );
}