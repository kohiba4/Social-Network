'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailReg, setEmailReg] = useState('');
    const [passwordReg, setPasswordReg] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [dob, setDob] = useState('');
    const [gender, setGender] = useState('');
    const [username, setUsername] = useState('');
    const [about, setAbout] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };    

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        const res = await signIn('credentials', {
            email,
            password,
            redirect: false,
            // callbackUrl: '/dashboard',
        });
        if (res?.ok) {
            // for websockets
            // openConnection() 
            router.push('/dashboard');
        }
        else alert('Invalid credentials');

        // console.log('User Info:', res);
    }

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
    
        // Validate required fields
        if (!firstName || !lastName || !dob || !emailReg || !passwordReg || !confirmPassword) {
            setError('All fields are required');
            return;
        }
    
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailReg)) {
            setError('Please enter a valid email address');
            return;
        }
    
        if (passwordReg !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
    
        const formData = new FormData();
        formData.append('username', username);
        formData.append('firstName', firstName);
        formData.append('lastName', lastName);
        formData.append('gender', gender);
        formData.append('dob', dob);
        formData.append('about', about);
        formData.append('email', emailReg);
        formData.append('password', passwordReg);
    
        // Only append if file is selected
        if (selectedFile) {
            formData.append('profileImage', selectedFile);
        }
        console.log('Form data:', formData);
    
        try {
            const res = await fetch('http://localhost:8080/api/register', {
                method: 'POST',
                body: formData,
            });
    
            if (res.ok) {
                alert('Registration successful');
                router.push('/dashboard');
            } else {
                const data = await res.json();
                setError(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            setError('Failed to connect to the server. Please try again.');
        }
    };    

      
    return (
        <div className="flex h-screen items-center justify-center">
            <form
                onSubmit={handleLogin}
                className="flex flex-col gap-4 w-96"
            >
                <h1 className="text-2xl font-bold">Login</h1>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border p-2 rounded"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border p-2 rounded"
                />
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded">
                    Login
                </button>
            </form>
            <form onSubmit={handleRegister} className="flex flex-col gap-4 w-96 pl-4">
                <h1 className="text-2xl font-bold">Register</h1>
                <input
                    type='text'
                    placeholder='first name'
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="border p-2 rounded"
                />
                <input
                    type='text'
                    placeholder='last name'
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="border p-2 rounded"
                />
                <input
                    type="text"
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="border p-2 rounded"
                />
                <input
                    type='date'
                    placeholder='date of birth'
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="border p-2 rounded"
                />
                <div className="flex flex-col">
                    <label htmlFor="profileImage" className="text-sm text-gray-600 mb-1">
                        Profile Picture (optional)
                    </label>
                    <input
                        id="profileImage"
                        type="file"
                        accept="image/jpeg,image/png,image/gif"
                        onChange={handleFileChange}
                        className="border p-2 rounded"
                    />
                </div>
                <select
                    id="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="border p-2 rounded w-full"
                    >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                </select>
                <input
                    type='email'
                    placeholder='email'
                    value={emailReg}
                    onChange={(e) => setEmailReg(e.target.value)}
                    className="border p-2 rounded"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={passwordReg}
                    onChange={(e) => setPasswordReg(e.target.value)}
                    className="border p-2 rounded"
                />
                <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="border p-2 rounded"
                />
                {error && <p className="text-red-500">{error}</p>}
                <button type="submit" className="bg-blue-500 text-white p-2 rounded">
                    Register
                </button>
            </form>
        </div>
    )
}
