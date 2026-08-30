import ExpenditureRegistrationForm from "./ExpenditureRegistrationForm"

function ExpenditureRegistrationModal() {
    return (
        <dialog id="payment_form" className="modal">
            <div className="modal-box border border-line bg-panel">
                <h3 className="font-Roboto text-xs uppercase tracking-widest text-chalk">Register Expenditure</h3>
                <ExpenditureRegistrationForm />
                <div className="modal-action">
                    <form method="dialog">
                        <button className="rounded-lg border border-line px-4 py-2 font-Roboto text-xs uppercase tracking-widest text-steel">Close</button>
                    </form>
                </div>
            </div>
        </dialog>
    )
}

export default ExpenditureRegistrationModal
