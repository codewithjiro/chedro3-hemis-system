import { useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { message, useSession } from '@/auth/session';
import api from '@/lib/api';
const fields = {
  programs: ['program_name', 'program_level', 'program_code', 'major_name', 'program_status'],
  faculty: ['full_name', 'employment_type', 'gender', 'highest_degree', 'faculty_rank', 'tenure'],
  institutions: [],
  'academic-years': ['year_label'],
};
type Props = { kind: keyof typeof fields; record: { id: number }; onDeleted?: () => void };
export default function RecordActions({ kind, record, onDeleted }: Props) {
  const modal = useRef<HTMLDialogElement>(null),
    cache = useQueryClient(),
    admin = useSession().data?.role === 'Admin';
  const [busy, setBusy] = useState(false);
  const url = '/' + kind + '/' + record.id;
  const value = (k: string) => String(Reflect.get(record, k) ?? '');
  async function change(op: 'edit' | 'delete' | 'activate', event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (
      op === 'delete' &&
      !confirm(
        'Delete ' +
          value(fields[kind][0] || 'institution_name') +
          ' and all linked records? This cannot be undone.',
      )
    )
      return;
    setBusy(true);
    try {
      if (op === 'delete') {
        await api.delete(url);
        onDeleted?.();
      } else if (op === 'activate') await api.patch(url + '/set-active');
      else if (event) await api.put(url, Object.fromEntries(new FormData(event.currentTarget)));
      modal.current?.close();
      await cache.invalidateQueries();
      toast.success('Changes saved');
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex items-center gap-3 text-sm">
      {kind === 'academic-years' && !Reflect.get(record, 'is_active') && admin && (
        <button type="button" disabled={busy} onClick={() => change('activate')}>
          Set active
        </button>
      )}
      {!!fields[kind].length && (admin || kind !== 'academic-years') && (
        <button type="button" className="text-blue-800 dark:text-blue-200" onClick={() => modal.current?.showModal()}>
          Edit
        </button>
      )}
      {admin && (
        <button type="button" className="text-red-700 dark:text-red-300" disabled={busy} onClick={() => change('delete')}>
          Delete
        </button>
      )}
      <dialog ref={modal} className="m-auto w-96 max-w-[95vw] rounded-xl p-6 shadow-xl backdrop:bg-black/40 dark:bg-surface dark:text-gray-900">
        <form onSubmit={(e) => change('edit', e)} className="space-y-3 text-left">
          <h2 className="text-xl font-semibold">Edit record</h2>
          {fields[kind].map((field, i) => (
            <label key={field} className="block capitalize">
              {field.replaceAll('_', ' ')}
              <input
                name={field}
                required={i === 0 || field === 'program_level'}
                defaultValue={value(field)}
                className="block mt-1 border border-gray-300 rounded-md p-2 w-full"
              />
            </label>
          ))}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => modal.current?.close()}>
              Cancel
            </button>
            <button className="bg-blue-800 rounded-md text-white px-4 py-2" disabled={busy}>
              Save
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
