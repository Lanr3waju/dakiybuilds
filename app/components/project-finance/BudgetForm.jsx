import { useState, useContext, useEffect } from 'react'
import { DakiyStore } from '@/context/context'
import { setBudget } from './supabaseTables'
import { useToast } from '../utils/Toast'

const categories = ['Labor', 'Material', 'Equipment', 'Subcontractor', 'Others']
const fieldLabel = 'mb-1 block font-Roboto text-xs uppercase tracking-widest text-steel'

function BudgetForm() {
    const { setBudgets, project, budgets, isDemo } = useContext(DakiyStore)
    const { showToast } = useToast()
    const [modifiedBudgets, setModifiedBudgets] = useState({})
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false)

    // Pre-fill with whatever budget already exists, so editing doesn't
    // mean blanking out and re-entering every category from scratch.
    useEffect(() => {
        if (budgets && Object.keys(budgets).length > 0) {
            setModifiedBudgets({
                Labor: budgets.Labor ?? '',
                Material: budgets.Material ?? '',
                Equipment: budgets.Equipment ?? '',
                Subcontractor: budgets.Subcontractor ?? '',
                Others: budgets.Others ?? '',
            })
        }
    }, [budgets])

    const handleBudgetChange = (category, value) => {
        setModifiedBudgets(prev => ({ ...prev, [category]: value }))
    }

    const validateForm = () => {
        const validationErrors = {}
        const { Labor, Material, Equipment, Subcontractor, Others } = modifiedBudgets

        if (Labor == null || Labor < 0) validationErrors.Labor = 'Labor budget must be greater than or equal to zero'
        if (Material == null || Material < 0) validationErrors.Material = 'Material budget must be greater than or equal to zero'
        if (Equipment == null || Equipment < 0) validationErrors.Equipment = 'Equipment budget must be greater than or equal to zero'
        if (Subcontractor == null || Subcontractor < 0) validationErrors.Subcontractor = 'Subcontractor budget must be greater than or equal to zero'
        if (Others == null || Others < 0) validationErrors.Others = 'Others budget must be greater than or equal to zero'

        if (!Labor && Labor !== 0) validationErrors.Labor = 'Labor budget is required'
        if (!Material && Material !== 0) validationErrors.Material = 'Material budget is required'
        if (!Equipment && Equipment !== 0) validationErrors.Equipment = 'Equipment budget is required'
        if (!Subcontractor && Subcontractor !== 0) validationErrors.Subcontractor = 'Subcontractor budget is required'
        if (!Others && Others !== 0) validationErrors.Others = 'Others budget is required'

        return validationErrors
    }

    const handleSubmitBudgets = async (e) => {
        e.preventDefault()

        if (isDemo) {
            window.dispatchEvent(
                new CustomEvent('dakiy-demo-guard', {
                    detail: {
                        action: 'update project budget',
                        trigger: 'mutation',
                    },
                })
            )
            return
        }

        setIsLoading(true)
        const validationErrors = validateForm()

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors)
            setIsLoading(false)
            return
        }

        const { error } = await setBudget(modifiedBudgets, project.id)
        if (error) {
            showToast(`${error.message} Try again!`, 'error')
        } else {
            setBudgets(prev => ({ ...prev, ...modifiedBudgets }))
            showToast('Budget saved', 'success')
        }
        setIsLoading(false)
    }

    const isSubmitEnabled = () => {
        return categories.every((c) => modifiedBudgets[c] >= 0)
    }

    return (
        <form onSubmit={handleSubmitBudgets}>
            {categories.map((category) => (
                <div key={category} className="my-3">
                    <label htmlFor={category} className={fieldLabel}>{category}</label>
                    <input
                        id={category}
                        name={category}
                        type="number"
                        value={modifiedBudgets[category] ?? ''}
                        placeholder="Budget amount"
                        className="input input-bordered w-full font-Roboto tabular-nums"
                        onChange={(e) => handleBudgetChange(category, parseFloat(e.target.value))}
                    />
                    {errors[category] && <div className="mt-1 font-Roboto text-xs text-red-700">{errors[category]}</div>}
                </div>
            ))}
            <button
                type="submit"
                className="mt-4 w-full rounded-lg bg-safety px-5 py-2.5 font-Roboto text-xs uppercase tracking-widest text-white disabled:opacity-40"
                disabled={!isSubmitEnabled() || isLoading}
            >
                {isLoading ? <span className="loading loading-dots loading-lg"></span> : 'Save Budget'}
            </button>
        </form>
    )
}

export default BudgetForm
