import { photos } from './api'

export default function LoginSkeleton() {
  return (
    <main
      aria-busy="true"
      className="grid min-h-svh bg-[#f4f9ef] p-3 text-[#152e27] md:grid-cols-2"
    >
      <span role="status" className="sr-only">
        Loading sign-in form
      </span>
      <div
        aria-hidden="true"
        className="relative hidden overflow-hidden rounded-3xl md:block"
      >
        <img
          className="absolute inset-0 size-full object-cover"
          src={photos[1]}
          alt=""
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-black/70 to-transparent p-12">
          <span className="mb-5 h-3 w-48 rounded workspace-skeleton-block" />
          <span className="mb-3 h-10 w-full max-w-lg rounded workspace-skeleton-block" />
          <span className="mb-3 h-10 w-11/12 max-w-lg rounded workspace-skeleton-block" />
          <span className="h-10 w-2/3 max-w-lg rounded workspace-skeleton-block" />
        </div>
      </div>
      <section
        aria-hidden="true"
        className="m-auto w-full max-w-sm space-y-5 px-4"
      >
        <span className="workspace-skeleton-block block h-5 w-40 rounded" />
        <span className="workspace-skeleton-block mt-12 block h-11 w-64 max-w-full rounded" />
        <span className="workspace-skeleton-block block h-4 w-full rounded" />
        <div className="space-y-2">
          <span className="workspace-skeleton-block block h-4 w-12 rounded" />
          <span className="workspace-skeleton-block block h-11 w-full rounded-xl" />
        </div>
        <div className="space-y-2">
          <span className="workspace-skeleton-block block h-4 w-16 rounded" />
          <span className="workspace-skeleton-block block h-11 w-full rounded-xl" />
        </div>
        <span className="workspace-skeleton-block block h-14 w-full rounded-xl" />
      </section>
    </main>
  )
}
