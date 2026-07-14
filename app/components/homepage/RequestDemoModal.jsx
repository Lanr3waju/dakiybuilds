import React from 'react'
import RequestDemoForm from './RequestDemoForm'

function RequestDemoModal() {
  return (
    <dialog
      id="request_demo_modal"
      className="modal modal-bottom rounded-lg bg-ink/40 sm:modal-middle"
    >
      <div className="modal-box border border-line bg-panel">
        <RequestDemoForm />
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

export default RequestDemoModal
