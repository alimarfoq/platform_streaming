import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const SeriesList = () => {
    const navigate = useNavigate()
    const { user } = useAuth()
    const [allContent, setAllContent] = useState([])
    const [series, setSeries] = useState([])
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [loading, setLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [likedVideos, setLikedVideos] = useState(new Set())

    const isLocalPath = (path) => {
        return path && !path.startsWith('http') && (path.includes(':') || path.startsWith('/') || path.startsWith('\\'));
    };

    const SIZE = 5

    const fetchSeries = async (pageNum) => {
        setLoading(true)
        try {
            // Fetch only SERIES (not individual videos)
            const response = await axios.get(`/api/content/series?page=${pageNum}&size=${SIZE}`)
            const data = response.data

            // Handle both paginated and non-paginated responses
            if (data.content) {
                // Paginated response
                setSeries(data.content)
                setTotalPages(data.totalPages)
                setAllContent(data.content)
            } else {
                // Non-paginated response
                setAllContent(data)
                const total = Math.ceil(data.length / SIZE)
                setTotalPages(total)
                const startIndex = pageNum * SIZE
                const endIndex = startIndex + SIZE
                setSeries(data.slice(startIndex, endIndex))
            }
        } catch (error) {
            console.error('Error fetching series:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = async (query) => {
        setSearchQuery(query)
        setPage(0)
        setLoading(true)

        if (!query.trim()) {
            fetchSeries(0)
            return
        }

        try {
            const response = await axios.get(`/api/content/series/search?q=${query}`)
            const results = response.data
            setAllContent(results)

            // Calculate pagination for search results
            const total = Math.ceil(results.length / SIZE)
            setTotalPages(total)
            setSeries(results.slice(0, SIZE))
        } catch (error) {
            console.error('Error searching content:', error)
        } finally {
            setLoading(false)
        }
    }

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

            setLikedVideos(prev => {
                const newSet = new Set(prev);
                if (newSet.has(videoId)) {
                    newSet.delete(videoId);
                } else {
                    newSet.add(videoId);
                }
                return newSet;
            });

            setSeries(prev => prev.map(v => {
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

    useEffect(() => {
        if (!searchQuery) {
            fetchSeries(page)
        } else {
            // Update displayed items for current page when page changes during search
            const startIndex = page * SIZE
            const endIndex = startIndex + SIZE
            setSeries(allContent.slice(startIndex, endIndex))
        }
        if (user) {
            fetchLikedStatus()
        }
    }, [page, searchQuery, user])

    const handlePrev = () => {
        if (page > 0) setPage(p => p - 1)
    }

    const handleNext = () => {
        if (page < totalPages - 1) setPage(p => p + 1)
    }

    if (loading && series.length === 0) return <div className="text-gray-400 p-4">Chargement des séries...</div>

    if (series.length === 0) return null

    return (
        <div className="mb-12">
            <div className="flex items-center justify-between mb-6 px-4">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <span className="text-3xl">📺</span> Séries
                </h2>

                {/* Search Bar */}
                <div className="flex-1 max-w-md mx-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Rechercher une série..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full bg-gray-800 text-white pl-10 pr-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600"
                        />
                        <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handlePrev}
                        disabled={page === 0}
                        className={`p-2 rounded-full ${page === 0 ? 'bg-gray-800 text-gray-600' : 'bg-gray-700 text-white hover:bg-purple-600'}`}
                    >
                        ←
                    </button>
                    <span className="text-gray-400 self-center text-sm">
                        Page {page + 1}/{totalPages || 1}
                    </span>
                    <button
                        onClick={handleNext}
                        disabled={page >= totalPages - 1}
                        className={`p-2 rounded-full ${page >= totalPages - 1 ? 'bg-gray-800 text-gray-600' : 'bg-gray-700 text-white hover:bg-purple-600'}`}
                    >
                        →
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 px-4">
                {series.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => navigate(`/series/${item.id}`)}
                        className="group relative bg-gray-800 rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-all duration-300 shadow-lg"
                    >
                        <div className="aspect-[2/3] bg-gray-900 relative">
                            {item.thumbnailUrl ? (
                                <img
                                    src={isLocalPath(item.thumbnailUrl) ? `/api/content/series/thumbnail/${item.id}` : item.thumbnailUrl}
                                    alt={item.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-purple-900/30 text-purple-400 text-4xl font-bold">
                                    {item.title.charAt(0)}
                                </div>
                            )}

                            {/* Like Button */}
                            {user && (
                                <button
                                    onClick={(e) => toggleLike(item.id, e)}
                                    className="absolute top-2 right-2 z-10 p-2 bg-black/60 hover:bg-black/80 rounded-full transition-all"
                                >
                                    <svg
                                        className={`w-5 h-5 ${likedVideos.has(item.id) ? 'text-red-500 fill-current' : 'text-white'}`}
                                        fill={likedVideos.has(item.id) ? 'currentColor' : 'none'}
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
                                    Voir les épisodes
                                </span>
                            </div>
                        </div>
                        <div className="p-3">
                            <h3 className="text-white font-bold truncate">{item.title}</h3>
                            <p className="text-gray-400 text-xs line-clamp-2 mt-1">{item.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div >
    )
}

export default SeriesList
