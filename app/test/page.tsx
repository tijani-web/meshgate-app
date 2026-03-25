'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface User {
  [key: string]: any;
}

export default function TestPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getUsers()
      .then(data => {
        setUsers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">API Test</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <pre className="mt-4 bg-gray-100 p-4 rounded">
          {JSON.stringify(users, null, 2)}
        </pre>
      )}
    </div>
  );
}