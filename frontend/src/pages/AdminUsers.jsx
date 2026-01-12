import { useState, useEffect } from 'react';
import axios from 'axios';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('/api/auth/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data);
        } catch (err) {
            setError('Failed to fetch users');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const toggleLock = async (userId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/auth/admin/users/${userId}/lock`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Refresh list or update local state
            setUsers(users.map(user =>
                user.id === userId ? { ...user, locked: !user.locked } : user
            ));
        } catch (err) {
            console.error('Failed to toggle lock status', err);
            alert('Failed to update user status');
        }
    };

    if (loading) return <div className="text-white text-center mt-8">Loading users...</div>;
    if (error) return <div className="text-red-500 text-center mt-8">{error}</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-white">User Management</h1>

            <div className="overflow-x-auto relative shadow-md sm:rounded-lg">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs uppercase bg-gray-700 text-gray-400">
                        <tr>
                            <th scope="col" className="py-3 px-6">ID</th>
                            <th scope="col" className="py-3 px-6">Username</th>
                            <th scope="col" className="py-3 px-6">Email</th>
                            <th scope="col" className="py-3 px-6">Role</th>
                            <th scope="col" className="py-3 px-6">Status</th>
                            <th scope="col" className="py-3 px-6">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-600">
                                <td className="py-4 px-6">{user.id}</td>
                                <td className="py-4 px-6 font-medium text-white whitespace-nowrap">
                                    {user.username}
                                </td>
                                <td className="py-4 px-6">{user.email}</td>
                                <td className="py-4 px-6">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${user.role === 'ADMIN' ? 'bg-purple-200 text-purple-800' : 'bg-blue-200 text-blue-800'
                                        }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${user.locked ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
                                        }`}>
                                        {user.locked ? 'LOCKED' : 'ACTIVE'}
                                    </span>
                                </td>
                                <td className="py-4 px-6">
                                    {user.role !== 'ADMIN' && (
                                        <button
                                            onClick={() => toggleLock(user.id)}
                                            className={`font-medium hover:underline ${user.locked ? 'text-green-500 hover:text-green-400' : 'text-red-500 hover:text-red-400'
                                                }`}
                                        >
                                            {user.locked ? 'Unlock' : 'Block'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
