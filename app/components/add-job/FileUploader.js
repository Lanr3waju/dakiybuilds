import { createClient } from '@/app/components/utils/supabase/client'

// Returns { success, path, error } instead of a bare boolean, and no
// longer takes a project name at all - the storage path is a random,
// always-unique id, decoupled entirely from anything about the
// project. Two projects (or the same project renamed) can never
// collide again, and the caller is expected to persist the returned
// `path` onto the project row (site_picture_path) rather than the
// old approach of re-deriving a filename from the project's name
// again at read time.
export const handleFileUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return { success: false, error: null }

  if (file.size > 1 * 1024 * 1024) {
    return { success: false, error: 'File size exceeds 1MB, upload another picture.' }
  }

  const supportedTypes = ['image/png', 'image/jpeg', 'image/webp']
  if (!supportedTypes.includes(file.type)) {
    return { success: false, error: 'File type not supported.' }
  }

  return uploadToSupabase(file)
}

const uploadToSupabase = async (file) => {
  const extension = file.name.split('.').pop()
  const uniquePath = `${crypto.randomUUID()}.${extension}`

  // Was previously a plain anon-key client with no session attached
  // at all, meaning every upload authenticated as the `anon`
  // PostgREST role - but this bucket's policy requires `authenticated`.
  // Every upload has likely been silently rejected by RLS since this
  // was written; the old "picture already exists" alert was almost
  // certainly this same auth failure, misreported. Using the shared
  // browser client (which carries the logged-in user's session) is
  // the actual fix, not the random-filename change alone.
  const supabase = createClient()
  const { error } = await supabase.storage.from('project-site-picture').upload(uniquePath, file)

  // Surfaces the real Supabase error instead of always assuming and
  // guessing "already exists" regardless of the actual cause - with a
  // random unique path per upload, a genuine name collision is no
  // longer possible anyway.
  if (error) {
    return { success: false, error: error.message }
  }
  return { success: true, path: uniquePath }
}
