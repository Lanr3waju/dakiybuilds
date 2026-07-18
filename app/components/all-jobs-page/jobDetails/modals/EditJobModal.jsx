// Edit Job Modal
export default function EditJobModal() {
  return (
    <dialog id="project_edit_successful" className="modal">
      <div className="modal-box w-11/12 max-w-5xl border border-line bg-panel">
        <h3 className="font-Shoulders text-lg font-bold uppercase text-chalk">
          Project Updated Successfully
        </h3>
        <div className="modal-action">
          <form method="dialog">
            <button className="rounded-sm border border-line px-4 py-2 font-Mono text-xs uppercase tracking-widest text-steel">
              Close
            </button>
          </form>
        </div>
      </div>
    </dialog>
  )
}
