import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminSeries = () => {
    const navigate = useNavigate();
    const [series, setSeries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingSeries, setEditingSeries] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        thumbnailUrl: ''
    });

    const isLocalPath = (path) => {
        return path && !path.startsWith('http') && (path.includes(':') || path.startsWith('/') || path.startsWith('\\'));
    };

    useEffect(() => {
        fetchSeries();
    }, []);

    const fetchSeries = async () => {
        try {
            console.log('Fetching series from /api/content/series...');
            const response = await axios.get('/api/content/series?page=0&size=100');
            console.log('Series response:', response.data);

            // Handle paginated response
            const seriesData = response.data.content || response.data;
            setSeries(Array.isArray(seriesData) ? seriesData : []);
        } catch (error) {
            console.error('Error fetching series:', error);
            console.error('Error details:', error.response?.data);
            setSeries([]);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (serie) => {
        setEditingSeries(serie);
        setFormData({
            title: serie.title,
            description: serie.description || '',
            thumbnailUrl: serie.thumbnailUrl || ''
        });
    };

    const handleSearch = async (query) => {
        setSearchQuery(query);

        // Simple debounce
        const timeoutId = setTimeout(async () => {
            if (!query.trim()) {
                fetchSeries();
                return;
            }

            try {
                const response = await axios.get(`/api/content/series/search?q=${query}`);
                const searchResults = Array.isArray(response.data) ? response.data : [];
                setSeries(searchResults);
            } catch (error) {
                console.error('Error searching series:', error);
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/content/series/${editingSeries.id}`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEditingSeries(null);
            fetchSeries();
        } catch (error) {
            console.error('Error updating series:', error);
            alert('Failed to update series');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/content/series', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowCreateForm(false);
            setFormData({ title: '', description: '', thumbnailUrl: '' });
            fetchSeries();
        } catch (error) {
            console.error('Error creating series:', error);
            alert('Failed to create series');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this series?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/content/series/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchSeries();
        } catch (error) {
            console.error('Error deleting series:', error);
            alert('Failed to delete series');
        }
    };

    if (loading) {
        return <div className="container mx-auto px-4 py-8 text-white">Loading...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold text-white">Manage Series</h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            setFormData({ title: '', description: '', thumbnailUrl: '' });
                            setShowCreateForm(true);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                        Create Series
                    </button>
                    <button
                        onClick={() => navigate('/admin')}
                        className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="mb-6">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search series by title..."
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="w-full bg-gray-800 text-white pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 border border-gray-700"
                    />
                    <svg
                        className="absolute left-3 top-3.5 w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>
            </div>

            {/* Create Series Modal */}
            {showCreateForm && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                        <h2 className="text-2xl font-bold text-white mb-4">Create New Series</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-gray-300 mb-2">Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-2">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white h-24"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-2">Thumbnail URL</label>
                                <input
                                    type="text"
                                    value={formData.thumbnailUrl}
                                    onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Create
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateForm(false)}
                                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editingSeries && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                        <h2 className="text-2xl font-bold text-white mb-4">Edit Series</h2>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-gray-300 mb-2">Title</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-2">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white h-24"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-2">Thumbnail URL</label>
                                <input
                                    type="text"
                                    value={formData.thumbnailUrl}
                                    onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Save
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditingSeries(null)}
                                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Series Table */}
            <div className="bg-gray-800 rounded-lg overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-900">
                        <tr>
                            <th className="px-6 py-3 text-left text-white">Thumbnail</th>
                            <th className="px-6 py-3 text-left text-white">Title</th>
                            <th className="px-6 py-3 text-left text-white">Description</th>
                            <th className="px-6 py-3 text-right text-white">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {series.map((serie) => (
                            <tr key={serie.id} className="border-t border-gray-700">
                                <td className="px-6 py-4">
                                    {serie.thumbnailUrl ? (
                                        <img
                                            src={isLocalPath(serie.thumbnailUrl) ? `/api/content/series/thumbnail/${serie.id}` : serie.thumbnailUrl}
                                            alt={serie.title}
                                            className="w-16 h-24 object-cover rounded"
                                        />
                                    ) : (
                                        <div className="w-16 h-24 bg-gray-700 rounded flex items-center justify-center text-gray-400">
                                            No Image
                                        </div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-white font-medium">{serie.title}</td>
                                <td className="px-6 py-4 text-gray-300 max-w-md truncate">
                                    {serie.description || 'No description'}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex gap-2 justify-end">
                                        <button
                                            onClick={() => navigate(`/admin/series/${serie.id}/episodes`)}
                                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
                                        >
                                            Episodes
                                        </button>
                                        <button
                                            onClick={() => handleEdit(serie)}
                                            className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(serie.id)}
                                            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {series.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                        No series found
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminSeries;
