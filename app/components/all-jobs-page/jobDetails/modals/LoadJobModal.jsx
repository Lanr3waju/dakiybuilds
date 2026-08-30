'use client'

import { DakiyStore } from '@/context/context'
import { updateCurrentProject } from '@/context/supabaseTables'
import { useContext } from 'react'

// Load Job Modal
export default function LoadJobModal({ currentProject }) {
  const { setProject } = useContext(DakiyStore)

  const handleLoadProject = async () => {
    const updateError = await updateCurrentProject(currentProject.id)
    if (updateError) {
      console.error('Error updating current project to the DB:', updateError)
    }

    setProject(currentProject)
    document.getElementById('project_load_successful').showModal()
  }

  return (
    <>
      <dialog id="project_load_successful" className="modal">
        <div className="modal-box w-11/12 max-w-5xl border border-line bg-panel">
          <h3 className="font-Jakarta text-lg font-bold uppercase text-chalk">
            Project Load Successful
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
        id="load_job_modal"
        className="modal modal-bottom sm:modal-middle"
      >
        <form method="dialog" className="modal-box border border-line bg-panel">
          <h3 className="font-Jakarta text-lg font-bold uppercase text-chalk">
            Load this project onto the app?
          </h3>
          <div className="mt-4 flex w-full items-center justify-center gap-3">
            <button
              onClick={handleLoadProject}
              className="rounded-lg bg-safety px-6 py-2 font-Roboto text-xs uppercase tracking-widest text-white"
            >
              Yes
            </button>
            <button className="rounded-lg border border-line px-6 py-2 font-Roboto text-xs uppercase tracking-widest text-steel">
              No
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
