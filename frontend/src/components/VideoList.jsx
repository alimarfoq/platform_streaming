import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const VideoList = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [likedVideos, setLikedVideos] = useState(new Set());

    useEffect(() => {
        fetchVideos();
        if (user) {
            fetchLikedStatus();
        }
    }, [user]);

    const fetchVideos = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/api/content');
            setVideos(response.data);
        } catch (error) {
            console.error('Error fetching videos:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLikedStatus = async () => {
        if (!user?.userId) return;

        try {
            const response = await axios.get(`/api/content/liked/${user.userId}`);
            const likedIds = new Set(response.data.map(v => v.id));
            setLikedVideos(likedIds);
        } catch (error) {
            console.error('Error fetching liked videos:', error);
        }
    };

    const toggleLike = async (videoId, e) => {
        e.stopPropagation();
        if (!user?.userId) {
            navigate('/login');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/content/${videoId}/like?userId=${user.userId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            setLikedVideos(prev => {
                const newSet = new Set(prev);
                if (newSet.has(videoId)) {
                    newSet.delete(videoId);
                } else {
                    newSet.add(videoId);
                }
                return newSet;
            });

            // Update video likes count
            setVideos(prev => prev.map(v => {
                if (v.id === videoId) {
                    return {
                        ...v,
                        likes: likedVideos.has(videoId) ? v.likes - 1 : v.likes + 1
                    };
                }
                return v;
            }));
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    if (loading && videos.length === 0) {
        return <div className="text-gray-400 p-4">Chargement des vidéos...</div>;
    }

    if (videos.length === 0) return null;

    return (
        <div className="mb-12">
            <div className="flex items-center justify-between mb-6 px-4">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <span className="text-3xl">🎬</span> Toutes les Vidéos
                </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 px-4">
                {videos.map((video) => (
                    <div
                        key={video.id}
                        onClick={() => navigate(`/video/${video.id}`)}
                        className="group relative bg-gray-800 rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-all duration-300 shadow-lg"
                    >
                        <div className="aspect-[2/3] bg-gray-900 relative">
                            {video.thumbnailUrl ? (
                                <img
                                    src={video.thumbnailUrl}
                                    alt={video.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-purple-900/30 text-purple-400 text-4xl font-bold">
                                    {video.title.charAt(0)}
                                </div>
                            )}

                            {/* Like Button */}
                            {user && (
                                <button
                                    onClick={(e) => toggleLike(video.id, e)}
                                    className="absolute top-2 right-2 z-10 p-2 bg-black/60 hover:bg-black/80 rounded-full transition-all"
                                >
                                    <svg
                                        className={`w-5 h-5 ${likedVideos.has(video.id) ? 'text-red-500 fill-current' : 'text-white'}`}
                                        fill={likedVideos.has(video.id) ? 'currentColor' : 'none'}
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                        />
                                    </svg>
                                </button>
                            )}

                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="bg-purple-600 text-white px-4 py-2 rounded-full font-bold transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                    ▶ Regarder
                                </span>
                            </div>
                        </div>
                        <div className="p-3">
                            <h3 className="text-white font-bold truncate">{video.title}</h3>
                            <p className="text-gray-400 text-xs line-clamp-2 mt-1">{video.description}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                                <span>👁 {video.views}</span>
                                <span>❤️ {video.likes}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VideoList;
