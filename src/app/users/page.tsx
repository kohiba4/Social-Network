// app/users/page.tsx
import ProfilesList from '@/components/profilesList'

export const dynamic = 'force-dynamic'  // optional: always fetch fresh data

export default async function UsersPage() {
  return <ProfilesList />
}
