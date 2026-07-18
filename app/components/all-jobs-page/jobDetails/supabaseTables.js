'use server'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const supabase = createServerComponentClient({ cookies })

// This function updates the project table based on the new contract sum and new finish date
export const updateProjectTable = async (
  { newContractSum, newFinishDate, subsequentPayments },
  { id }
) => {
  // Initialize an empty object to store properties that need to be updated.
  let updateObject = {}

  // Check if 'newContractSum' exists and is truthy.
  if (newContractSum !== '') {
    // If 'newContractSum' is truthy, add it to the 'updateObject' with the key 'new_contract_sum'.
    updateObject = { ...updateObject, new_contract_sum: newContractSum }
  }

  // Check if 'newFinishDate' exists and is truthy.
  if (newFinishDate !== '') {
    // If 'newFinishDate' is truthy, add it to the 'updateObject' with the key 'new_finish_date'.
    updateObject = { ...updateObject, new_finish_date: newFinishDate }
  }

  // Check if 'subsequentPayments' exists and is truthy.
  if (subsequentPayments !== '') {
    // If 'subsequentPayments' is truthy, add it to the 'updateObject' with the key 'latest_client_payment'.
    updateObject = {
      ...updateObject,
      latest_client_payment: subsequentPayments,
    }
  }

  // The 'updateObject' will contain properties based on the conditions evaluated above.

  // Perform the update operation
  if (id) {
    const { error } = await supabase
      .from('projects')
      .update(updateObject)
      .eq('id', id)
      .select()

    // If there's an error, return it
    if (error) {
      return error
    } else {
      return true
    }
  } else {
    console.error('Wrong ID')
  }
}

export const getProjectsPlus = async (projectId) => {
  let { data: projectsPlus, error } = await supabase
    .from('projects_plus')
    .select('*')
    // Filters
    .eq('project_id', projectId)

  if (error) {
    console.error(error)
  } else {
    return projectsPlus
  }
}
