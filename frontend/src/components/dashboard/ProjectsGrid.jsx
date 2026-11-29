import React from 'react';
import {
  BiCodeAlt,
  BiDotsHorizontalRounded,
  BiGlobe,
  BiRightArrowAlt,
} from 'react-icons/bi';
import { BsLightningCharge } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

const getStatusStyles = (status) => {
  switch (status?.toLowerCase()) {
    case 'active':
      return {
        dot: 'bg-emerald-400',
        text: 'text-emerald-400',
        badge: 'bg-emerald-400/[0.08] border-emerald-400/15',
        label: 'Active',
      };
    case 'warning':
      return {
        dot: 'bg-amber-400',
        text: 'text-amber-400',
        badge: 'bg-amber-400/[0.08] border-amber-400/15',
        label: 'Warning',
      };
    default:
      return {
        dot: 'bg-zinc-500',
        text: 'text-zinc-400',
        badge: 'bg-white/[0.04] border-white/[0.08]',
        label: 'Inactive',
      };
  }
};

const formatNumber = (value = 0) =>
  new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);

const ProjectCard = ({ project, onClick }) => {
  const status = getStatusStyles(project.status);
  const isProduction = project.environment?.toLowerCase() === 'production';

  return (
    <button
      type="button"
      onClick={() => onClick?.(project)}
      className="group relative flex min-h-[230px] w-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1D1829] p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-[#241D33] hover:shadow-[0_16px_45px_rgba(0,0,0,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#161022] active:scale-[0.99]"
    >
      {/* Subtle decorative highlight */}
      <div className="pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full bg-violet-500/[0.07] blur-3xl transition-opacity duration-300 group-hover:bg-violet-500/[0.13]" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/[0.10] text-violet-300 transition-colors duration-300 group-hover:border-violet-400/25 group-hover:bg-violet-500/[0.16]">
          <BiCodeAlt size={25} />
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${status.badge} ${status.text}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </span>

          <BiDotsHorizontalRounded className="text-xl text-zinc-500 transition-colors group-hover:text-zinc-300" />
        </div>
      </div>

      <div className="relative mt-5 min-w-0">
        <h3 className="truncate text-[17px] font-semibold tracking-tight text-white transition-colors group-hover:text-violet-200">
          {project.name || 'Untitled Project'}
        </h3>

        <div className="mt-2 flex min-w-0 items-center gap-2 text-xs text-zinc-500">
          <BiGlobe className="shrink-0 text-sm" />
          <span className="truncate">
            {project.baseUrl || 'No URL configured'}
          </span>
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <BsLightningCharge className="text-violet-400" />
            Total Requests
          </div>
          <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-white">
            {formatNumber(project.requestCount)}
          </p>
        </div>

        <span
          className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold ${
            isProduction
              ? 'border-sky-400/15 bg-sky-400/[0.07] text-sky-300'
              : 'border-violet-400/15 bg-violet-400/[0.07] text-violet-300'
          }`}
        >
          {isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}
        </span>
      </div>

      <div className="relative mt-auto flex items-center justify-end pt-4">
        <span className="flex items-center gap-1 text-xs font-medium text-zinc-500 transition-all duration-300 group-hover:gap-2 group-hover:text-violet-300">
          View analytics
          <BiRightArrowAlt size={17} />
        </span>
      </div>
    </button>
  );
};

const ProjectsGrid = ({ projects = []}) => {
  const navigate = useNavigate()
  if (!projects.length) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#1D1829]/50 px-5 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
          <BiCodeAlt size={28} />
        </div>

        <h3 className="mt-5 text-base font-semibold text-white">
          No projects yet
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
          Your projects will appear here once you connect an API and start
          monitoring its performance.
        </p>
      </div>
    );
  }

  return (
    <section className="w-full">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Your Projects
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Monitor and explore your connected applications.
          </p>
        </div>

        <span className="shrink-0 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-400">
          {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard
            key={project._id}
            project={project}
            onClick={() => navigate(`/observix/overview/${project._id}`)}
          />
        ))}
      </div>
    </section>
  );
};

export default ProjectsGrid;
