
import React from 'react';
import {
  BiCodeAlt,
  BiPlus,
  BiRightArrowAlt,
  BiRocket,
} from 'react-icons/bi';
import { BsLightningCharge, BsShieldCheck } from 'react-icons/bs';

const EmptyProjects = ({ onCreateProject }) => {
  return (
    <section className="relative isolate flex min-h-[420px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/[0.07] bg-[#1D1829] px-6 py-12 text-center sm:px-10">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-violet-500/[0.08] blur-[90px]" />
        <div className="absolute -bottom-28 -right-20 h-64 w-64 rounded-full bg-indigo-500/[0.08] blur-[90px]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(#a78bfa_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      {/* Icon composition */}
      <div className="relative mb-7">
        <div className="absolute inset-0 scale-150 rounded-full bg-violet-500/10 blur-2xl" />

        <div className="relative flex h-20 w-20 items-center justify-center rounded-[26px] border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-indigo-500/10 shadow-[0_12px_40px_rgba(124,58,237,0.12)]">
          <BiCodeAlt className="text-[38px] text-violet-300" />
        </div>

        <div className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-400/20 bg-[#1D1829] text-emerald-400 shadow-lg">
          <BsLightningCharge size={14} />
        </div>
      </div>

      {/* Content */}
      <span className="mb-3 rounded-full border border-violet-400/15 bg-violet-400/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-300">
        Get started with Observix
      </span>

      <h2 className="max-w-lg text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Your monitoring journey starts here.
      </h2>

      <p className="mt-3 max-w-md text-sm leading-7 text-zinc-400">
        Connect your first application to start tracking API performance,
        monitoring errors, and understanding what's happening behind the scenes.
      </p>

      {/* CTA */}
      <button
        type="button"
        onClick={onCreateProject}
        className="group mt-8 inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-violet-500 px-6 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(139,92,246,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-violet-400 hover:shadow-[0_12px_30px_rgba(139,92,246,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1D1829] active:translate-y-0"
      >
        <BiPlus size={19} />
        Create Your First Project
        <BiRightArrowAlt
          size={19}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </button>

      {/* Feature highlights */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-white/[0.07] pt-6">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <BsLightningCharge className="text-violet-400" />
          Real-time monitoring
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <BsShieldCheck className="text-emerald-400" />
          API insights
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <BiRocket className="text-sky-400" />
          Quick integration
        </div>
      </div>
    </section>
  );
};

export default EmptyProjects;
