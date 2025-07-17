import UsersListComponent from '@/components/usersList';

export default async function Page() {
  return (
    <div className='flex w-[calc(100%+6rem)] h-screen -m-12'>
      <UsersListComponent />
    </div>
  );
}
