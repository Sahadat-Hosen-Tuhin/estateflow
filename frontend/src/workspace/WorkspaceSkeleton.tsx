export default function WorkspaceSkeleton() {
  return (
    <main
      aria-busy="true"
      className="min-h-svh bg-[#f3f6f1] text-[#19332b] lg:pl-60"
    >
      <span role="status" className="sr-only">
        Loading workspace
      </span>
      <aside
        aria-hidden="true"
        className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-[#102f27] p-4 lg:flex"
      >
        <div className="mb-8 flex items-center gap-3 p-3">
          <span className="workspace-skeleton-block h-7 w-32 rounded-md" />
        </div>
        <div className="mb-6 space-y-3 rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="workspace-skeleton-block block h-3 w-16 rounded" />
          <span className="workspace-skeleton-block block h-4 w-28 rounded" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 7 }, (_, index) => (
            <span
              key={index}
              className="workspace-skeleton-block block h-10 rounded-xl"
            />
          ))}
        </div>
      </aside>

      <section
        aria-hidden="true"
        className="mx-auto max-w-[1560px] p-4 sm:p-7 xl:p-10"
      >
        <header className="mb-7 flex items-center gap-3">
          <span className="workspace-skeleton-block size-9 rounded-xl lg:hidden" />
          <div className="min-w-0 flex-1 space-y-2">
            <span className="workspace-skeleton-block block h-3 w-20 rounded" />
            <span className="workspace-skeleton-block block h-7 w-44 max-w-full rounded" />
          </div>
          <span className="workspace-skeleton-block size-10 rounded-xl" />
          <span className="workspace-skeleton-block size-10 rounded-xl" />
          <span className="workspace-skeleton-block hidden size-10 rounded-full sm:block" />
        </header>

        <div className="mb-5 flex flex-wrap gap-2">
          <span className="workspace-skeleton-block h-10 w-32 rounded-xl" />
          <span className="workspace-skeleton-block h-10 w-36 rounded-xl" />
          <span className="workspace-skeleton-block h-10 w-36 rounded-xl" />
          <span className="workspace-skeleton-block h-10 w-20 rounded-xl" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm"
            >
              <span className="workspace-skeleton-block mb-5 block h-3 w-24 rounded" />
              <span className="workspace-skeleton-block mb-3 block h-8 w-32 rounded" />
              <span className="workspace-skeleton-block block h-3 w-20 rounded" />
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-6"
            >
              <span className="workspace-skeleton-block block h-5 w-40 rounded" />
              <span className="workspace-skeleton-block block h-12 rounded-xl" />
              <span className="workspace-skeleton-block block h-12 rounded-xl" />
              <span className="workspace-skeleton-block block h-12 rounded-xl" />
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
