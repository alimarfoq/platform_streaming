import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminEpisodes = () => {
    const { seriesId } = useParams();
    const navigate = useNavigate();
    const [series, setSeries] = useState(null);
    const [episodes, setEpisodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingEpisode, setEditingEpisode] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        videoUrl: '',
        thumbnailUrl: ''
    });

    const isLocalPath = (path) => {
        return path && !path.startsWith('http') && (path.includes(':') || path.startsWith('/') || path.startsWith('\\'));
    };

    useEffect(() => {
        fetchSeriesAndEpisodes();
    }, [seriesId]);

    const fetchSeriesAndEpisodes = async () => {
        try {
            const [seriesRes, episodesRes] = await Promise.all([
                axios.get(`/api/content/series/${seriesId}`),
                axios.get(`/api/content/series/${seriesId}/episodes`)
            ]);
            setSeries(seriesRes.data);
            setEpisodes(episodesRes.data.content || episodesRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');

            const payload = {
                ...formData,
                type: 'VIDEO',
                userId: parseInt(userId),
                series: { id: parseInt(seriesId) }
            };

            if (editingEpisode) {
                await axios.put(`/api/content/${editingEpisode.id}`, payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/content', payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }

            setShowForm(false);
            setEditingEpisode(null);
            setFormData({ title: '', description: '', videoUrl: '', thumbnailUrl: '' });
            fetchSeriesAndEpisodes();
        } catch (error) {
            console.error('Error saving episode:', error);
            alert('Failed to save episode');
        }
    };

    const handleEdit = (episode) => {
        setEditingEpisode(episode);
        setFormData({
            title: episode.title,
            description: episode.description || '',
            videoUrl: episode.videoUrl || '',
            thumbnailUrl: episode.thumbnailUrl || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this episode?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/content/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchSeriesAndEpisodes();
        } catch (error) {
            console.error('Error deleting episode:', error);
            alert('Failed to delete episode');
        }
    };

    if (loading) {
        return <div className="container mx-auto px-4 py-8 text-white">Loading...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Manage Episodes</h1>
                    <p className="text-gray-400 mt-2">Series: {series?.title}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            setEditingEpisode(null);
                            setFormData({ title: '', description: '', videoUrl: '', thumbnailUrl: '' });
                            setShowForm(true);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                        Add Episode
                    </button>
                    <button
                        onClick={() => navigate('/admin/series')}
                        className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
                    >
                        Back to Series
                    </button>
                </div>
            </div>

            {/* Episode Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-2xl font-bold text-white mb-4">
                            {editingEpisode ? 'Edit Episode' : 'Add Episode'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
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
                                <label className="block text-gray-300 mb-2">Video URL</label>
                                <input
                                    type="text"
                                    value={formData.videoUrl}
                                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                                    className="w-full bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
                                    required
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
                                    {editingEpisode ? 'Update' : 'Add'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingEpisode(null);
                                    }}
                                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Episodes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {episodes.map((episode) => (
                    <div key={episode.id} className="bg-gray-800 rounded-lg overflow-hidden">
                        <div className="aspect-video bg-gray-900 relative">
                            {episode.thumbnailUrl ? (
                                <img
                                    src={isLocalPath(episode.thumbnailUrl) ? `/api/content/thumbnail/${episode.id}` : episode.thumbnailUrl}
                                    alt={episode.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    No Thumbnail
                                </div>
                            )}
                        </div>
                        <div className="p-4">
                            <h3 className="text-white font-bold mb-2">{episode.title}</h3>
                            <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                                {episode.description || 'No description'}
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(episode)}
                                    className="flex-1 px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(episode.id)}
                                    className="flex-1 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {episodes.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                    No episodes found. Click "Add Episode" to create one.
                </div>
            )}
        </div>
    );
};

export default AdminEpisodes;
