'use client'
import { PERMISSION_GROUPS, ROLES, ROLE_PRESETS, ROLE_DESCRIPTIONS } from '../utils/permissions.js'

// Shared role-dropdown + granular permission checklist, used both when
// inviting a new team member and when editing an existing one. Picking
// a role fills in that role's preset, but every individual permission
// stays fully editable afterward - this is the "custom checklist"
// behavior, not a locked-in role.
function PermissionChecklist({ role, setRole, permissions, setPermissions }) {
  const handleRoleChange = (newRole) => {
    setRole(newRole)
    setPermissions(ROLE_PRESETS[newRole] || {})
  }

  const togglePermission = (key) => {
    setPermissions({ ...permissions, [key]: !permissions[key] })
  }

  return (
    <div>
      <label className="mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel">
        Role
      </label>
      <select
        value={role}
        onChange={(e) => handleRoleChange(e.target.value)}
        className="select select-bordered w-full"
      >
        <option value="" disabled>
          Select a role
        </option>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      {role && (
        <p className="mt-1 font-Roboto text-xs text-steel">{ROLE_DESCRIPTIONS[role]}</p>
      )}

      {role && (
        <div className="mt-4 rounded-lg border border-line bg-canvas p-3">
          <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
            Permissions
          </p>
          <p className="mt-1 font-Roboto text-xs text-steel">
            Starts from the role above — toggle anything to customize it for this person.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PERMISSION_GROUPS.map((group) => (
              <div key={group.key}>
                <p className="font-Roboto text-sm font-semibold text-concrete">
                  {group.label}
                </p>
                <div className="mt-1 flex flex-col gap-1.5">
                  {group.permissions.map((p) => (
                    <label
                      key={p.key}
                      className="flex items-center gap-2 font-Roboto text-sm text-steel"
                    >
                      <input
                        type="checkbox"
                        className="checkbox checkbox-sm"
                        checked={!!permissions[p.key]}
                        onChange={() => togglePermission(p.key)}
                      />
                      {p.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PermissionChecklist
