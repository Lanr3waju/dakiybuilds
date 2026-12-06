import { DakiyStore } from '@/context/context'
import { useContext, useState } from 'react'
import { registerExpenditure } from './supabaseTables'
import { useToast } from '../utils/Toast'

const fieldLabel = 'mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel'

const ExpenditureRegistrationForm = () => {
    const { project, expenditures, setExpenditures, setTotalExpenditure, isDemo } = useContext(DakiyStore)
    const { showToast } = useToast()
    const [formData, setFormData] = useState({
        amount: '',
        category: '',
        description: '',
        beneficiary: '',
        evidence: null,
    })
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        setFormData((prev) => ({ ...prev, evidence: file }))
    };

    const validateForm = () => {
        const validationErrors = {}
        const { amount, category, description, beneficiary } = formData;

        if (!amount) validationErrors.amount = 'Amount is required'
        else if (amount <= 0) validationErrors.amount = 'Amount must be greater than zero'
        else if (amount > 10000000) validationErrors.amount = 'Amount must be less than or equal to 10,000,000';

        if (!category) validationErrors.type = 'Type is required'
        if (!description) validationErrors.description = 'Description is required'
        else if (description.length > 50) validationErrors.description = 'Description must be 50 characters or less';

        if (!beneficiary) validationErrors.beneficiary = 'Beneficiary is required'
        else if (beneficiary.length > 25) validationErrors.beneficiary = 'Beneficiary must be 25 characters or less';

        return validationErrors
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (isDemo) {
            window.dispatchEvent(
                new CustomEvent('dakiy-demo-guard', {
                    detail: {
                        action: 'record a project expense',
                        trigger: 'mutation',
                    },
                })
            )
            return
        }

        setIsLoading(true)
        const validationErrors = validateForm();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors)
            setIsLoading(false)
            return;
        }

        const { data, error } = await registerExpenditure(formData, project.id)
        if (error?.message) {
            showToast(`${error.message} Try again!`, 'error')
        } else {
            // Update local state directly instead of a full refetch -
            // the new row is already in `data`, so there's no need to
            // round-trip back to the database just to display it.
            setExpenditures([data, ...expenditures])
            setTotalExpenditure((prev) => prev + parseFloat(data.amount || 0))
            showToast('Expenditure successfully added', 'success')
            setFormData({
                amount: '',
                category: '',
                description: '',
                beneficiary: '',
                evidence: null,
            })
            document.getElementById('payment_form').close() // Ensure this ID exists in your DOM
        }
        setIsLoading(false)
    };

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    };

    return (
        <form className='font-Roboto' onSubmit={handleSubmit}>
            <div className='mt-5'>
                <label htmlFor="amount" className={fieldLabel}>Amount ({project?.currency || 'USD'})</label>
                <input
                    type="number"
                    id="amount"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    className="input input-bordered w-full font-Roboto tabular-nums"
                />
                {errors.amount && <span className="mt-1 block text-sm text-red-700">{errors.amount}</span>}
            </div>

            <div className='mt-5'>
                <label htmlFor="category" className={fieldLabel}>Category</label>
                <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="select select-bordered w-full"
                >
                    <option value="">Select Category</option>
                    <option value="Labor">Labor</option>
                    <option value="Material">Material</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Subcontractor">Subcontractor</option>
                    <option value="Others">Others</option>
                </select>
                {errors.category && <span className="mt-1 block text-sm text-red-700">{errors.category}</span>}
            </div>

            <div className='mt-5'>
                <label htmlFor="description" className={fieldLabel}>Description</label>
                <input
                    type="text"
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                />
                {errors.description && <span className="mt-1 block text-sm text-red-700">{errors.description}</span>}
            </div>

            <div className='mt-5'>
                <label htmlFor="beneficiary" className={fieldLabel}>Beneficiary</label>
                <input
                    type="text"
                    id="beneficiary"
                    name="beneficiary"
                    value={formData.beneficiary}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                />
                {errors.beneficiary && <span className="mt-1 block text-sm text-red-700">{errors.beneficiary}</span>}
            </div>

            <div className='mt-5'>
                <label htmlFor="evidence" className={fieldLabel}>Evidence (receipt / invoice image)</label>
                <input
                    type="file"
                    id="evidence"
                    name="evidence"
                    onChange={handleFileChange}
                    className="file-input file-input-bordered w-full"
                />
                {errors.evidence && <span className="mt-1 block text-sm text-red-700">{errors.evidence}</span>}
            </div>

            <button className="mt-5 block w-full rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40" disabled={isLoading} type="submit">
                {isLoading ? <span className="loading loading-dots loading-lg"></span> : 'Submit Expenditure'}
            </button>
        </form>
    )
};

export default ExpenditureRegistrationForm
