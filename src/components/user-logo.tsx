import Image from 'next/image';

export function UserLogo({ pfp, username }: { pfp?: string; username: string }) {
    return (
        <>
        {pfp ? (
            <Image
                src={`http://localhost:8080/images/${pfp.split('/').pop()}`}
                alt={`${username}'s profile picture`}
                width={100}
                height={100}
                className="w-full h-full rounded-full object-cover"
            />
        ) : (
        <Image
            src={`data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><circle cx='50' cy='50' r='50' fill='%239ca3af'/><text x='50%' y='55%' text-anchor='middle' fill='white' font-size='50' font-family='Arial' font-weight='bold' dy='.3em'>${username.charAt(0).toUpperCase()}</text></svg>`}
            alt={username}
            width={100}
            height={100}
            className="w-full h-full rounded-full object-cover"
        />
        )}
        </>
    );
}
    