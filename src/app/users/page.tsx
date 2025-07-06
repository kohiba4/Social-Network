// app/users/page.tsx
import ProfilesList from '@/components/profilesList'

export const dynamic = 'force-dynamic'  // optional: always fetch fresh data

export default async function UsersPage() {
  // Remove the server-side fetch completely since we need session cookies
  // and server-side can't access browser cookies properly
  return <ProfilesList />
}
