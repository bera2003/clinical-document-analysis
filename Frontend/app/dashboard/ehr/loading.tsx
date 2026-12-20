
export default function EHRLoading() {
  const shimmer =
    "clinical-shimmer rounded-xl bg-slate-200/80 dark:bg-slate-800";

  const card =
    "rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70";

  return (
    <div
      role="status"
      aria-label="Loading EHR integration"
      className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
    >
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-3">
          <div className={`${shimmer} h-3 w-36`} />
          <div className={`${shimmer} h-9 w-56`} />
          <div className={`${shimmer} h-4 w-64 max-w-full`} />
        </div>

        <div className={`${shimmer} h-11 w-36`} />
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 sm:p-8">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="flex-1 space-y-5">
            <div className="clinical-shimmer h-7 w-48 rounded-full bg-white/10" />

            <div className="space-y-3">
              <div className="clinical-shimmer h-8 w-64 max-w-full rounded-lg bg-white/10" />
              <div className="clinical-shimmer h-8 w-80 max-w-full rounded-lg bg-teal-400/10" />
            </div>

            <div className="space-y-2">
              <div className="clinical-shimmer h-4 w-full max-w-lg rounded bg-white/10" />
              <div className="clinical-shimmer h-4 w-3/4 max-w-md rounded bg-white/10" />
            </div>

            <div className="flex flex-wrap gap-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="clinical-shimmer h-9 w-32 rounded-lg bg-white/10"
                />
              ))}
            </div>
          </div>

          <div className="min-w-[220px] space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="clinical-shimmer h-10 w-10 rounded-xl bg-teal-400/10" />
            <div className="clinical-shimmer h-3 w-28 rounded bg-white/10" />
            <div className="clinical-shimmer h-6 w-36 rounded bg-white/10" />
            <div className="clinical-shimmer h-3 w-32 rounded bg-white/10" />
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className={card}>
            <div className={`${shimmer} h-11 w-11`} />
            <div className={`${shimmer} mt-5 h-4 w-28`} />
            <div className={`${shimmer} mt-3 h-8 w-24`} />
            <div className={`${shimmer} mt-3 h-3 w-36 max-w-full`} />
          </div>
        ))}
      </div>

      {/* FHIR Server Details */}
      <div className={card}>
        <div className="flex items-center gap-3">
          <div className={`${shimmer} h-12 w-12`} />

          <div className="space-y-2">
            <div className={`${shimmer} h-5 w-44`} />
            <div className={`${shimmer} h-3 w-48 max-w-full`} />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <div className={`${shimmer} h-3 w-20`} />
              <div className={`${shimmer} h-5 w-28`} />
            </div>
          ))}
        </div>
      </div>

      {/* Patient Directory */}
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`${shimmer} h-12 w-12`} />

            <div className="space-y-2">
              <div className={`${shimmer} h-5 w-36`} />
              <div className={`${shimmer} h-3 w-48 max-w-full`} />
            </div>
          </div>

          <div className={`${shimmer} h-10 w-full sm:w-64`} />
        </div>

        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 dark:border-slate-800"
            >
              <div className={`${shimmer} h-12 w-12 shrink-0`} />

              <div className="flex-1 space-y-2">
                <div className={`${shimmer} h-4 w-36 max-w-full`} />
                <div className={`${shimmer} h-3 w-48 max-w-full`} />
              </div>

              <div className={`${shimmer} hidden h-8 w-24 sm:block`} />
            </div>
          ))}
        </div>
      </div>

      {/* Import History */}
      <div className={card}>
        <div className="flex items-center gap-3">
          <div className={`${shimmer} h-12 w-12`} />

          <div className="space-y-2">
            <div className={`${shimmer} h-5 w-36`} />
            <div className={`${shimmer} h-3 w-48 max-w-full`} />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className={`${shimmer} h-16 w-full`}
            />
          ))}
        </div>
      </div>

      {/* Integration Notice */}
      <div className={`${shimmer} h-20 w-full rounded-2xl`} />
    </div>
  );
}