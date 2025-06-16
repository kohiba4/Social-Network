import UsersListComponent from '@/components/usersList';

export default async function Page() {
  return (
    <>
      <UsersListComponent />
      <div>
        <h1>Messages</h1>
      </div>
    </>
  );
}
