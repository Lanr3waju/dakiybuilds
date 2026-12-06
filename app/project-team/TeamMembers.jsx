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
      <div className="overflow-x-auto font-Roboto">
        <table className="table table-zebra table-xs">
          <thead className="bg-primary-content text-neutral-content">
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Status</th>
              <th>Added</th>
              <th>More</th>
            </tr>
          </thead>
          <tbody>
            {teamMembers.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center opacity-60">
                  No team members added to this project yet.
                </td>
              </tr>
            ) : (
              teamMembers.map(({ id, name, role, email, status, created_at }) => (
                <tr key={id}>
                  <td>{name || '—'}</td>
                  <td>{role || '—'}</td>
                  <td className="capitalize">{email}</td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        status === 'active' ? 'badge-success' : 'badge-warning'
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                  <td>{created_at ? new Date(created_at).toLocaleDateString() : '—'}</td>
                  <td>
                    <button
                      onClick={() => handleRemove(id)}
                      className="btn btn-outline btn-error btn-xs"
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
