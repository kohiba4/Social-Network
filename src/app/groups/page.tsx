'use client';

import { useSession } from 'next-auth/react';
import { useState } from 'react';

export default function Page() {
  const { data: session } = useSession();
  const userId = session?.user?.id || '';

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General Discussion'); // Default category
  const [message, setMessage] = useState('');

  const handleCreateGroup = async () => {
    if (!userId) {
      alert('You must be logged in to create a group');
      return;
    }

    const res = await fetch('http://localhost:8080/api/groups', {  // Updated URL
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        description,
        creator_id: userId,
        category, // Send category along with other fields
      }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessage('Group created successfully!');
      setShowForm(false);
      setTitle('');
      setDescription('');
      setCategory('General Discussion');  // Reset category
    } else {
      setMessage(data.error || 'Something went wrong');
    }
  };

  return (
    <div>
      <h1>Groups</h1>
      {session ? (
        <>
          <p>Welcome, </p>
          <button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Create Group'}
          </button>

          {showForm && (
            <div>
              <input
                placeholder="Group Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <br />
              <textarea
                placeholder="Group Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <br />
              {/* Add category dropdown */}
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="General Discussion">General Discussion</option>
                <option value="Technology">Technology</option>
                <option value="Sports">Sports</option>
                <option value="Music">Music</option>
                <option value="Education">Education</option>
              </select>
              <br />
              <button onClick={handleCreateGroup}>Submit</button>
            </div>
          )}

          {message && <p>{message}</p>}
        </>
      ) : (
        <p>Please sign in to create groups.</p>
      )}
    </div>
  );
}
