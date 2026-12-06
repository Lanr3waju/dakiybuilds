'use client'
import { useContext, useState } from 'react'
import { useRouter } from 'next/navigation'
import EditableProjectForm from './UpdateProjectInfo'
import RecordVariationForm from './RecordVariationForm'
import { DakiyStore } from '@/context/context'
import { deleteProject } from './supabaseTables'
import { useToast } from '../utils/Toast'
import { usePermissions } from '../utils/usePermissions'
import LoadingScreen from '../utils/LoadingScreen'
import ProjectEmptyState from '../utils/ProjectEmptyState'

function ProjectSettingsPage() {
  const router = useRouter()
  const { project, projects, setProjects, setProject, setCurrentProjectId } =
    useContext(DakiyStore)
  const { showToast } = useToast()
  const { settings_manage, loading: permissionsLoading } = usePermissions()
  const [isDeleting, setIsDeleting] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  if (!project?.id) {
    return (
      <ProjectEmptyState
        title="No Project Selected for Settings"
        description="Select or create a project to configure project information, update client details, record variations, or manage settings."
      />
    )
  }

  const handleDelete = async () => {
    if (!project?.id || confirmText !== project.name) return

    setIsDeleting(true)
    const { success, error } = await deleteProject(project.id)
    setIsDeleting(false)

    if (error) {
      showToast(`Could not delete project: ${error}`, 'error')
      return
    }

    if (success) {
      const remaining = projects.filter((p) => p.id !== project.id)
      setProjects(remaining)
      setProject(remaining[0] || {})
      setCurrentProjectId(remaining[0]?.id || '')
      document.getElementById('delete_project_modal')?.close()
      router.push('/all-jobs')
    }
  }

  return (
    <main className="bg-blueprint-grid min-h-screen bg-canvas p-4 md:p-6">
      <p className="font-Roboto text-xs uppercase tracking-[0.2em] text-chalk">
        This project only
      </p>
      <h1 className="mt-1 font-Jakarta text-2xl font-black uppercase text-concrete md:text-3xl">
        Project Settings
      </h1>

      {permissionsLoading ? (
        <LoadingScreen />
      ) : !settings_manage ? (
        <p className="mt-6 rounded-lg border-2 border-safety bg-safety/10 p-6 text-center font-Roboto text-lg font-bold text-safety">
          You don&apos;t have access to this project&apos;s settings.
        </p>
      ) : (
        <>
          <section className="mt-5 rounded-lg border border-line bg-panel p-4">
            <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
              Update Project Information
            </p>
            <EditableProjectForm />
          </section>

          <RecordVariationForm />

          <section className="mt-8">
            <p className="font-Roboto text-xs uppercase tracking-widest text-red-700">
              Danger zone
            </p>

            <section className="mt-3 rounded-lg border border-red-500/40 bg-red-500/5 p-4 text-center">
              <h3 className="my-2 font-Roboto text-sm text-concrete">
                This deletes the project and everything in it, permanently.
              </h3>
              <button
                className="mx-auto mt-2 block w-full rounded-lg border border-red-500 px-4 py-2.5 font-Roboto text-xs uppercase tracking-widest text-red-700 transition-colors hover:bg-red-500 hover:text-white md:w-auto"
                onClick={() => document.getElementById('delete_project_modal').showModal()}
              >
                Delete this project
              </button>
            </section>

            <dialog id="delete_project_modal" className="modal">
              <div className="modal-box border border-line bg-panel">
                <h3 className="font-Jakarta text-lg font-bold uppercase text-red-700">
                  Delete &ldquo;{project?.name}&rdquo;?
                </h3>
                <p className="py-2 font-Roboto text-sm text-steel">
                  This permanently deletes the project along with its budgets,
                  expenditures, logs, schedule, resources, team, and documents.
                  This cannot be undone.
                </p>
                <p className="py-2 font-Roboto text-sm text-concrete">
                  Type <span className="text-red-700">{project?.name}</span> to confirm.
                </p>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  className="input input-bordered w-full"
                />
                <div className="modal-action">
                  <form method="dialog">
                    <button className="rounded-lg border border-line px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-steel">
                      Cancel
                    </button>
                  </form>
                  <button
                    onClick={handleDelete}
                    disabled={confirmText !== project?.name || isDeleting}
                    className="rounded-lg bg-red-500 px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isDeleting ? 'Deleting...' : 'Delete permanently'}
                  </button>
                </div>
              </div>
            </dialog>
          </section>
        </>
      )}
    </main>
  )
}

export default ProjectSettingsPage
