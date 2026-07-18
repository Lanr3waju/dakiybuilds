import { removeTeamMember } from './supabaseTables'

function TeamMembers({ teamMembers, setTeamMembers }) {
  const handleRemove = async (id) => {
    const { success } = await removeTeamMember(id)
    if (success) {
      setTeamMembers(teamMembers.filter((member) => member.id !== id))
    }
  }

  return (
    <section className="mt-5">
      <p className="font-Mono text-xs uppercase tracking-widest text-chalk">
        Members {teamMembers.length > 0 && `(${teamMembers.length})`}
      </p>
      <div className="mt-3 overflow-x-auto rounded-sm border border-line">
        <table className="table w-full">
          <thead>
            <tr className="border-b border-line bg-panel font-Mono text-[10px] uppercase tracking-widest text-steel">
              <th className="p-3 text-left font-normal">Name</th>
              <th className="p-3 text-left font-normal">Role</th>
              <th className="p-3 text-left font-normal">Email</th>
              <th className="p-3 text-left font-normal">Status</th>
              <th className="p-3 text-left font-normal">Added</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="bg-panel">
            {teamMembers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center font-Plex text-sm text-steel">
                  No team members added to this project yet.
                </td>
              </tr>
            ) : (
              teamMembers.map(({ id, name, role, email, status, created_at }) => (
                <tr key={id} className="border-b border-line last:border-b-0">
                  <td className="p-3 font-Plex text-sm text-concrete">{name || '—'}</td>
                  <td className="p-3 font-Plex text-sm text-steel">{role || '—'}</td>
                  <td className="p-3 font-Plex text-sm capitalize text-steel">{email}</td>
                  <td className="p-3">
                    <span
                      className={`rounded-sm px-2 py-1 font-Mono text-[10px] uppercase tracking-widest ${
                        status === 'active'
                          ? 'bg-chalk/10 text-chalk'
                          : 'bg-safety/10 text-safety'
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="p-3 font-Mono text-[10px] uppercase tracking-widest text-steel">
                    {created_at ? new Date(created_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => handleRemove(id)}
                      className="rounded-sm border border-line px-2 py-1 font-Mono text-[10px] uppercase tracking-widest text-steel transition-colors hover:border-red-500 hover:text-red-400"
                    >
                      remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default TeamMembers
