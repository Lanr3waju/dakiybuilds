'use client'
import { useContext, useState } from 'react'
import { useRouter } from 'next/navigation'
import HorizontalLine from '../utils/HorizontalLine'
import EditableProjectForm from './UpdateProjectInfo'
import { DakiyStore } from '@/context/context'
import { deleteProject } from './supabaseTables'

function ProjectSettingsPage() {
  const router = useRouter()
  const { project, projects, setProjects, setProject, setCurrentProjectId } =
    useContext(DakiyStore)
  const [isDeleting, setIsDeleting] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  const handleDelete = async () => {
    if (!project?.id || confirmText !== project.name) return

    setIsDeleting(true)
    const { success, error } = await deleteProject(project.id)
    setIsDeleting(false)

    if (error) {
      alert(`Could not delete project: ${error}`)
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
    <main className="p-4">
      <h1 className="font-medium uppercase text-primary md:text-lg">
        Project Settings
      </h1>
      <HorizontalLine />
      <section className="my-8 rounded-lg bg-base-200/70 p-4">
        <h2 className="font-semibold uppercase text-primary-content/75">
          Update Project Information
        </h2>
        <EditableProjectForm />
      </section>
      <HorizontalLine />
      <section className="mt-8">
        <h2 className="font-semibold uppercase text-primary-content/75">
          Danger zone
        </h2>

        <section className="my-3 rounded-lg border-2 border-error bg-error/10 p-4 text-center">
          <h3 className="my-3 font-semibold text-warning-content">
            This button deletes the project and all the contained data from the
            database <span className="text-2xl font-bold text-error">‼</span>
          </h3>
          <button
            className="btn btn-error mx-auto mb-3 block w-full md:w-2/5"
            onClick={() => document.getElementById('delete_project_modal').showModal()}
          >
            Delete this project
          </button>
        </section>

        <dialog id="delete_project_modal" className="modal">
          <div className="modal-box">
            <h3 className="text-lg font-bold text-error">
              Delete &ldquo;{project?.name}&rdquo;?
            </h3>
            <p className="py-2 text-sm">
              This permanently deletes the project along with its budgets,
              expenditures, logs, schedule, resources, team, and documents.
              This cannot be undone.
            </p>
            <p className="py-2 text-sm font-semibold">
              Type <span className="text-error">{project?.name}</span> to confirm.
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="input input-bordered w-full"
            />
            <div className="modal-action">
              <form method="dialog" className="flex gap-2">
                <button className="btn">Cancel</button>
              </form>
              <button
                onClick={handleDelete}
                disabled={confirmText !== project?.name || isDeleting}
                className="btn btn-error"
              >
                {isDeleting ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </dialog>
      </section>
    </main>
  )
}

export default ProjectSettingsPage
