import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { type Account, useSession, message } from '@/auth/session';
export default function Accounts() {
  const { data: me } = useSession(),
    cache = useQueryClient();
  const [busy, setBusy] = useState(false);
  const accounts = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get<Account[]>('/admin/users')).data,
  });
  const audit = useQuery({
    queryKey: ['audit'],
    queryFn: async () =>
      (
        await api.get<{ id: number; actor: string; target: string; action: string; created_at: string }[]>(
          '/admin/audit',
        )
      ).data,
  });
  async function update(user: Account, action: string) {
    if (!window.confirm(action + ' ' + user.email + '?')) return;
    setBusy(true);
    try {
      const url = '/admin/users/' + user.id + '/';
      if (action === 'Promote to Admin' || action === 'Change to Staff')
        await api.patch(url + 'role', { role: user.role === 'Admin' ? 'Staff' : 'Admin' });
      else await api.post(url + action.toLowerCase());
      toast.success('Account updated');
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
      cache.invalidateQueries({ queryKey: ['accounts'] });
      cache.invalidateQueries({ queryKey: ['audit'] });
      cache.invalidateQueries({ queryKey: ['dashboard-stats'] });
    }
  }
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">User management</h1>
      {accounts.isError && <p role="alert">Unable to load accounts.</p>}
      {['pending', 'active', 'deactivated', 'rejected'].map((status) => (
        <section key={status} className="bg-surface border border-slate-200 rounded-xl p-5">
          <h2 className="font-bold capitalize">{status}</h2>
          {accounts.data
            ?.filter((u) => u.status === status)
            .map((u) => (
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 mt-3 pt-3"
                key={u.id}
              >
                <div>
                  {u.name} · {u.role}
                  <p className="text-sm text-slate-500 break-all">{u.email}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {me?.id !== u.id &&
                    (status === 'pending'
                      ? ['Approve', 'Reject']
                      : status === 'active'
                        ? [u.role === 'Admin' ? 'Change to Staff' : 'Promote to Admin', 'Deactivate']
                        : status === 'deactivated'
                          ? ['Activate']
                          : []
                    ).map((a) => (
                      <button
                        key={a}
                        disabled={busy}
                        className="text-sm rounded-lg border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 py-2 px-3 hover:bg-blue-50 dark:hover:bg-blue-950"
                        onClick={() => update(u, a)}
                      >
                        {a}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          {!accounts.data?.some((u) => u.status === status) && (
            <p className="mt-2 text-sm text-slate-500">{accounts.isLoading ? 'Loading…' : 'No accounts'}</p>
          )}
        </section>
      ))}
      <section className="bg-surface p-5 rounded-xl">
        <h2 className="font-bold">Audit log</h2>
        {audit.isError && <p>Unable to load events.</p>}
        {audit.data?.map((a) => (
          <p key={a.id} className="border-b border-slate-100 text-sm py-3 break-words">
            {new Date(a.created_at).toLocaleString()} · {a.actor} · {a.action} · {a.target}
          </p>
        ))}
      </section>
    </div>
  );
}
