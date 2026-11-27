
import React from "react";

const shimmerStyle = {
  background:
    "linear-gradient(100deg, #211a30 20%, #302641 40%, #211a30 60%)",
  backgroundSize: "200% 100%",
  animation: "dashboardShimmer 1.8s ease-in-out infinite",
};

const Skeleton = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`rounded-xl ${className}`}
    style={shimmerStyle}
  />
);

const DashboardShimmer = () => {
  return (
    <div className="min-h-screen w-full bg-[#161022] px-4 py-6 sm:px-6 lg:px-8">
      <style>
        {`
          @keyframes dashboardShimmer {
            0% { background-position: 100% 0; }
            100% { background-position: -100% 0; }
          }

          @media (prefers-reduced-motion: reduce) {
            .dashboard-skeleton {
              animation: none !important;
            }
          }
        `}
      </style>

      <div className="mx-auto max-w-[1600px] space-y-8">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <Skeleton className="h-8 w-52 sm:w-64" />
            <Skeleton className="h-4 w-64 max-w-full sm:w-80" />
          </div>

          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>

        {/* Stats */}
        <section
          aria-label="Loading dashboard statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1d172b] p-5 shadow-lg shadow-black/10"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-10 rounded-xl" />
              </div>

              <div className="mt-6 space-y-3">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </section>

        {/* Projects heading */}
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>

            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>

          {/* Project cards */}
          <div
            aria-label="Loading projects"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-white/[0.06] bg-[#1d172b] p-5 shadow-lg shadow-black/10"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-11 w-11 rounded-xl" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>

                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>

                <div className="my-6 h-px bg-white/[0.06]" />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-5 w-24" />
                  </div>

                  <div className="space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-8 w-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardShimmer;
