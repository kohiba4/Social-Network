'use client';

interface ChatBoxProps {
  selectedUser: string;
}

export default function ChatBox({ selectedUser }: ChatBoxProps) {
  return (
    <div className="p-4 border-l w-full">
      <h2 className="text-lg font-bold mb-4">Chat with {selectedUser}</h2>
      {/* Add your messages and websocket logic here */}
    </div>
  );
}