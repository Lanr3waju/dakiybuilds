import { createClient } from '@/app/components/utils/supabase/server'
import { NextResponse } from 'next/server'
import { signUpSchema } from '@/app/components/utils/validation/schemas'
import { firstValidationError } from '@/app/components/utils/validation/validate'

export async function POST(request) {
  try {
    const requestUrl = new URL(request.url)
    const formData = await request.formData()
    const email = formData.get('email')
    const password = formData.get('password')

    const validationError = firstValidationError(signUpSchema, { email, password })
    if (validationError) {
      return NextResponse.json({ message: validationError, status: 400 })
    }

    const supabase = await createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${requestUrl.origin}/auth/callback`,
      },
    })

    if (error) {
      return NextResponse.json({ message: error.message, status: error.status || 400 })
    }

    return NextResponse.json({ message: 'Request successful', status: 301 })
  } catch (err) {
    console.error('[auth/sign-up] Unexpected error:', err?.message || err)
    return NextResponse.json({ message: 'Unable to create account right now. Please try again.', status: 500 })
  }
}
