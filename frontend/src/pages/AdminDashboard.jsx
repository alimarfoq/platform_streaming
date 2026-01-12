import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const navigate = useNavigate();
    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-white">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Manage Content Card */}
                <div
                    onClick={() => navigate('/admin/upload')}
                    className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg"
                >
                    <h2 className="text-2xl font-bold text-white mb-2">📤 Manage Content</h2>
                    <p className="text-gray-200">Upload new movies and series</p>
                </div>

                {/* Manage Users Card */}
                <div
                    onClick={() => navigate('/admin/users')}
                    className="bg-gradient-to-br from-red-600 to-pink-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg"
                >
                    <h2 className="text-2xl font-bold text-white mb-2">👥 Manage Users</h2>
                    <p className="text-gray-200">View and manage user accounts</p>
                </div>

                {/* Manage Series Card */}
                <div
                    onClick={() => navigate('/admin/series')}
                    className="bg-gradient-to-br from-green-600 to-teal-600 rounded-xl p-6 cursor-pointer hover:scale-105 transition-transform shadow-lg"
                >
                    <h2 className="text-2xl font-bold text-white mb-2">📺 Manage Series</h2>
                    <p className="text-gray-200">Edit series and manage episodes</p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
