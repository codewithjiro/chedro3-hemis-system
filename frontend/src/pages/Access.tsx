import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';
import { message, useSession } from '@/auth/session';
export default function Access({ register = false }: { register?: boolean }) {
  const [shown, show] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [sent, setSent] = useState(false);
  const session = useSession(),
    navigate = useNavigate();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { name, email, password, confirm } = Object.fromEntries(new FormData(e.currentTarget));
    if (register && password !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    try {
      await api.post(register ? '/auth/register' : '/auth/login', { name, email, password });
      if (register) setSent(true);
      else {
        const result = await session.refetch();
        if (!result.data) throw Error();
        navigate('/', { replace: true });
      }
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen grid lg:grid-cols-[45%_55%] bg-white">
      <section className="relative overflow-hidden flex flex-col justify-between bg-gradient-to-br from-[#071c43] to-[#144daa] text-white px-7 py-7 lg:p-14">
        <div className="flex items-center gap-4">
          <img src="/logo/chedlogo.png" alt="CHED" className="h-16 w-16 object-contain" />
          <div>
            <strong>Commission on Higher Education</strong>
            <p className="text-blue-200 text-sm">Regional Office III · Central Luzon</p>
          </div>
        </div>
        <div className="hidden lg:block relative z-10">
          <div className="h-1 w-14 bg-amber-400 mb-7" />
          <h1 className="text-6xl font-bold tracking-tight">HEMIS</h1>
          <p className="text-2xl mt-4 max-w-sm leading-relaxed text-blue-100">
            Higher Education Management Information System
          </p>
        </div>
        <div
          aria-hidden
          className="hidden lg:block absolute -bottom-56 -right-60 rounded-full w-[580px] h-[580px] border-[72px] border-white/5 outline-1 outline-offset-[42px] outline-white/15"
        />
        <p className="hidden lg:block text-sm text-blue-200">CHED Regional Office III</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm text-slate-900">
          {sent ? (
            <>
              <CheckCircle2 className="text-green-600 mb-4" size={40} />
              <h2 className="text-3xl font-bold">Request submitted</h2>
              <p className="my-5 text-slate-600">
                An Admin must approve your account before you can sign in.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold tracking-tight">
                {register ? 'Create account' : 'Sign in to HEMIS'}
              </h2>
              <p className="my-3 text-slate-500">
                {register
                  ? 'Request access for your regional office work.'
                  : 'Enter your email and password to continue.'}
              </p>
              <form onSubmit={submit} className="mt-7 space-y-5">
                {(register ? ['name', 'email', 'password', 'confirm'] : ['email', 'password']).map(
                  (field) => {
                    const secret = field === 'confirm' || field === 'password';
                    return (
                      <div key={field}>
                        <label className="block text-sm font-semibold mb-2" htmlFor={field}>
                          {
                            {
                              name: 'Full name',
                              email: 'Email address',
                              password: 'Password',
                              confirm: 'Confirm password',
                            }[field]
                          }
                        </label>
                        <div className="relative">
                          <input
                            id={field}
                            name={field}
                            required
                            autoComplete={secret ? (register ? 'new-password' : 'current-password') : field}
                            type={secret && !shown ? 'password' : field === 'email' ? 'email' : 'text'}
                            minLength={secret && register ? 12 : 1}
                            maxLength={secret ? 128 : field === 'name' ? 120 : 254}
                            placeholder={secret && register ? 'At least 12 characters' : undefined}
                            className="border border-slate-300 rounded-lg w-full py-3 pl-3 pr-12 focus:ring-2 focus:ring-blue-600 outline-none"
                          />
                          {field === 'password' && (
                            <button
                              type="button"
                              className="absolute right-3 top-3.5 text-slate-500"
                              aria-label={shown ? 'Hide password' : 'Show password'}
                              onClick={() => show(!shown)}
                            >
                              {shown ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  },
                )}
                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}
                <button
                  disabled={busy}
                  className="flex items-center gap-2 justify-center rounded-lg w-full bg-blue-800 hover:bg-blue-900 text-white py-3 font-semibold disabled:opacity-60"
                >
                  {busy ? 'Please wait…' : register ? 'Request account' : 'Sign in'}
                  <ArrowRight size={17} />
                </button>
              </form>
            </>
          )}
          <p className="text-sm mt-7 text-center text-slate-600">
            {register ? 'Already registered? ' : 'Need access? '}
            <Link
              className="font-semibold text-blue-800 hover:underline"
              to={register ? '/login' : '/register'}
            >
              {register ? 'Sign in' : 'Create account'}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
