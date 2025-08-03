// 'use client';

// import { useState, useEffect } from 'react';

// interface User {
//   id: number;
//   username: string;
//   firstName: string;
//   lastName: string;
// }

// export function useAuth() {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     checkAuthStatus();
//   }, []);

//   const checkAuthStatus = async () => {
//     try {
//       const response = await fetch('http://localhost:8080/api/auth/me', {
//         credentials: 'include', // Include cookies for session
//       });

//       if (response.ok) {
//         const userData = await response.json();
//         setUser(userData);
//       } else {
//         setUser(null);
//       }
//     } catch (error) {
//       console.error('Auth check failed:', error);
//       setUser(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isAuthenticated = !!user;

//   return {
//     user,
//     isAuthenticated,
//     loading,
//     checkAuthStatus,
//   };
// }
