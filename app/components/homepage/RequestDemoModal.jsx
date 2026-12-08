import React from 'react'
import RequestDemoForm from './RequestDemoForm'

function RequestDemoModal() {
  return (
    <dialog
      id="request_demo_modal"
      className="modal modal-bottom bg-slate-900/40 backdrop-blur-sm sm:modal-middle"
    >
      <div className="modal-box rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <RequestDemoForm />
        <div className="modal-action">
          <form method="dialog">
            <button className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 font-Roboto text-xs font-semibold uppercase tracking-wider text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              Close
            </button>
          </form>
        </div>
      </div>
    </dialog>
  )
}

export default RequestDemoModal
