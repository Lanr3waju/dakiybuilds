import BudgetForm from "./BudgetForm"

function BudgetRegistrationModal() {
    return (
        <dialog id="budget_form" className="modal">
            <div className="modal-box border border-line bg-panel">
                <h3 className="font-Mono text-xs uppercase tracking-widest text-chalk">Set Budget</h3>
                <BudgetForm />
                <div className="modal-action">
                    <form method="dialog">
                        <button className="rounded-sm border border-line px-4 py-2 font-Mono text-xs uppercase tracking-widest text-steel">Close</button>
                    </form>
                </div>
            </div>
        </dialog>
    )
}

export default BudgetRegistrationModal
