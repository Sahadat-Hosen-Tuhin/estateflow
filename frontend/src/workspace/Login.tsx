import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { api, photos } from './api'

export default function Login({
  onLogin,
}: {
  onLogin: () => void | Promise<void>
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <main className="grid min-h-svh bg-[#f4f9ef] p-3 text-[#152e27] md:grid-cols-2">
      <div className="relative hidden overflow-hidden rounded-3xl md:block">
        <img
          className="absolute inset-0 size-full object-cover"
          src={photos[1]}
          alt=""
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-black/70 to-transparent p-12 text-white">
          <span className="text-sm uppercase tracking-[.24em]">
            EstateFlow · Dhaka
          </span>
          <h1 className="mt-5 max-w-lg text-5xl leading-tight tracking-tight">
            Your properties, people and daily work in one place.
          </h1>
        </div>
      </div>
      <form
        className="m-auto w-full max-w-sm space-y-5 px-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          try {
            await api(
              'auth/login',
              Object.fromEntries(new FormData(e.currentTarget)),
            )
            await onLogin()
          } catch (err) {
            setError((err as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <a href="/" className="font-bold">
          Back to EstateFlow
        </a>
        <h2 className="mt-12 text-4xl font-semibold tracking-tight">
          Welcome back
        </h2>
        <p className="text-sm text-slate-600">
          Sign in with your demo account to open your workspace.
        </p>
        {['email', 'password'].map((k) => (
          <label className="block text-sm font-semibold capitalize" key={k}>
            {k}
            <input
              className="mt-2 w-full rounded-xl border border-emerald-950/15 bg-white p-3 font-normal"
              required
              type={k}
              name={k}
              autoComplete={k === 'email' ? 'username' : 'current-password'}
            />
          </label>
        ))}
        <button
          disabled={busy}
          className="flex w-full justify-between rounded-xl bg-[#163d32] p-4 font-medium text-white hover:bg-emerald-800"
        >
          {busy ? 'Signing in...' : 'Sign in'}
          <ArrowUpRight />
        </button>
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      </form>
    </main>
  )
}
