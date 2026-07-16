'use client'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabase = createClientComponentClient()
const BUCKET = 'project-documents'

export const getDocuments = async (projectId) => {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching documents:', error.message)
    return []
  }
  return data
}

export const uploadDocument = async (projectId, file, category) => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const filePath = `${projectId}/${Date.now()}-${file.name}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file)

  if (uploadError) {
    return { error: uploadError.message }
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(filePath)

  const { data, error } = await supabase
    .from('documents')
    .insert({
      project_id: projectId,
      uploaded_by: user?.id,
      name: file.name,
      category: category || 'Uncategorized',
      file_path: filePath,
      file_url: publicUrl,
      size: file.size,
    })
    .select()
    .single()

  if (error) {
    // Roll back the uploaded file if the row insert fails, so storage
    // and the database don't drift out of sync with each other.
    await supabase.storage.from(BUCKET).remove([filePath])
    return { error: error.message }
  }

  return { data }
}

export const deleteDocument = async (id, filePath) => {
  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([filePath])

  if (storageError) {
    return { error: storageError.message }
  }

  const { error } = await supabase.from('documents').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}
