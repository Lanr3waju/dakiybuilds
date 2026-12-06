'use client'
import { useRouter } from 'next/navigation'
import { deleteProject } from '../../../project-settings/supabaseTables'
import { useContext } from 'react'
import { DakiyStore } from '@/context/context'
import { useToast } from '../../../utils/Toast'

// Delete Job Modal
export default function DeleteJobModal({ currentProject, setDeleteState }) {
  const { setProjects, projects, isDemo } = useContext(DakiyStore)
  const { showToast } = useToast()
  const router = useRouter()

  const handleDeleteProject = async (e) => {
    if (e?.preventDefault) e.preventDefault()

    if (isDemo) {
      try {
        document.getElementById('delete_job_modal')?.close?.()
      } catch (err) {
        void err
      }
      window.dispatchEvent(
        new CustomEvent('dakiy-demo-guard', {
          detail: {
            action: 'delete project',
            trigger: 'mutation',
          },
        })
      )
      return
    }

    const { success, error } = await deleteProject(currentProject.id)

    if (error) {
      showToast(`Could not delete project: ${error}`, 'error')
      return
    }

    if (success) {
      const updatedProjects = projects.filter(
        (project) => project.id !== currentProject.id
      )
      setProjects([...updatedProjects])
      document.getElementById('project_delete_successful').showModal()
      router.push('/all-jobs')
    }
  }

  return (
    <>
      <dialog id="project_delete_successful" className="modal">
        <div className="modal-box w-11/12 max-w-5xl border border-line bg-panel">
          <h3 className="font-Jakarta text-lg font-bold uppercase text-chalk">
            Project Deleted Successfully
          </h3>
          <div className="modal-action">
            <form method="dialog">
              <button className="rounded-lg border border-line px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-steel">
                Close
              </button>
            </form>
          </div>
        </div>
      </dialog>

      <dialog
        id="delete_job_modal"
        className="modal modal-bottom sm:modal-middle"
      >
        <form method="dialog" className="modal-box border border-line bg-panel">
          <h3 className="font-Jakarta text-lg font-bold uppercase text-red-700">
            Are you sure you want to delete this project?
          </h3>
          <div className="mt-4 flex w-full items-center justify-center gap-3">
            <button
              onClick={handleDeleteProject}
              className="rounded-lg border border-red-500 px-6 py-2 font-Roboto text-xs uppercase tracking-widest text-red-700 hover:bg-red-500 hover:text-white"
            >
              Yes
            </button>
            <button
              className="rounded-lg border border-line px-6 py-2 font-Roboto text-xs uppercase tracking-widest text-steel"
              onClick={() => setDeleteState(false)}
            >
              No
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
