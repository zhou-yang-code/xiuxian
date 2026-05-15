'use client'

import Link from 'next/link'
import { useAuth } from '@/lib/auth'

export default function LoginButton() {
  const { session } = useAuth()

  if (session) {
    return null
  }

  return (
    <Link href="/login" className="btn-primary text-sm">
      踏入仙途
    </Link>
  )
}