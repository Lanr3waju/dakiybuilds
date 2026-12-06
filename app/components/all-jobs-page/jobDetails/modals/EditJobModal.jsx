// Edit Job Modal
export default function EditJobModal() {
  return (
    <dialog id="project_edit_successful" className="modal">
      <div className="modal-box w-11/12 max-w-5xl border border-line bg-panel">
        <h3 className="font-Jakarta text-lg font-bold uppercase text-chalk">
          Project Updated Successfully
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
  )
}
