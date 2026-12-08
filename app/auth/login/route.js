import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'
import { loginSchema } from '@/app/components/utils/validation/schemas'
import { firstValidationError } from '@/app/components/utils/validation/validate'

export async function POST(request) {
  try {
    const formData = await request.formData()
    const email = formData.get('email')
    const password = formData.get('password')

    const validationError = firstValidationError(loginSchema, { email, password })
    if (validationError) {
      return NextResponse.json({ message: validationError, status: 400 })
    }

    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      return NextResponse.json({ message: error.message, status: error.status || 400 })
    }

    return NextResponse.json({ message: 'Request successful', status: 200 })
  } catch (err) {
    console.error('[auth/login] Unexpected error:', err?.message || err)
    return NextResponse.json({ message: 'Unable to sign in right now. Please try again.', status: 500 })
  }
}
