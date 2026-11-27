
import React from "react";
import { BiErrorCircle } from "react-icons/bi";
import { FiRefreshCw, FiArrowLeft } from "react-icons/fi";

const DashboardError = ({
  onRetry,
  isRetrying = false,
  message = "We couldn't load your dashboard data. Please check your connection and try again.",
}) => {
  return (
    <div className="flex min-h-[65vh] w-full items-center justify-center bg-[#161022] px-4 py-12">
      <div
        role="alert"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/[0.07] bg-[#1d172b] px-6 py-10 text-center shadow-2xl shadow-black/20 sm:px-10"
      >
        {/* Ambient background */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-red-500/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-purple-500/[0.08] blur-3xl" />

        <div className="relative">
          {/* Error icon */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-red-400/15 bg-red-500/[0.08] shadow-lg shadow-red-950/20">
            <BiErrorCircle className="h-11 w-11 text-red-400" />
          </div>

          {/* Content */}
          <div className="mt-7 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-400">
              Something went wrong
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Unable to load dashboard
            </h2>

            <p className="mx-auto max-w-sm text-sm leading-6 text-gray-400">
              {message}
            </p>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onRetry}
              disabled={isRetrying || !onRetry}
              className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-violet-600 px-7 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-violet-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1d172b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <FiRefreshCw
                className={`h-4 w-4 ${
                  isRetrying ? "animate-spin" : "transition-transform group-hover:rotate-180"
                }`}
              />
              {isRetrying ? "Retrying..." : "Try again"}
            </button>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-500">
            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
            Dashboard connection interrupted
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardError;
