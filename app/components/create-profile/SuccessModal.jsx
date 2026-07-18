'use client'

function SuccessModal() {
  return (
    <>
      <dialog
        id="account_creation_modal"
        className="modal modal-bottom sm:modal-middle"
      >
        <form method="dialog" className="modal-box border border-line bg-panel">
          <h3 className="font-Shoulders text-lg font-bold uppercase text-chalk">
            Profile created successfully
          </h3>
          <div className="modal-action">
            <button className="rounded-sm bg-safety px-4 py-2 font-Mono text-xs uppercase tracking-widest text-ink">
              Close
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}

export default SuccessModal
