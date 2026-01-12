import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const SeriesDetail = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [series, setSeries] = useState(null)
    const [episodes, setEpisodes] = useState([])
    const [adjacent, setAdjacent] = useState({ prev: null, next: null })
    const [loading, setLoading] = useState(true)
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)
    const SIZE = 5

    const isLocalPath = (path) => {
        return path && !path.startsWith('http') && (path.includes(':') || path.startsWith('/') || path.startsWith('\\'));
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [seriesRes, episodesRes, adjacentRes] = await Promise.all([
                    axios.get(`/api/content/series/${id}`),
                    axios.get(`/api/content/series/${id}/episodes?page=${page}&size=${SIZE}&sort=title`),
                    axios.get(`/api/content/series/${id}/adjacent`)
                ])
                setSeries(seriesRes.data)
                setEpisodes(episodesRes.data.content || [])
                setTotalPages(episodesRes.data.totalPages || 0)
                setTotalElements(episodesRes.data.totalElements || 0)
                setAdjacent(adjacentRes.data)
            } catch (error) {
                console.error('Error fetching series data:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [id, page])

    const handlePrevPage = () => {
        if (page > 0) setPage(p => p - 1)
    }

    const handleNextPage = () => {
        if (page < totalPages - 1) setPage(p => p + 1)
    }

    if (loading) return <div className="text-center text-white py-20">Chargement...</div>
    if (!series) return <div className="text-center text-white py-20">Série introuvable</div>

    return (
        <div className="min-h-screen bg-gray-900 pb-20">
            {/* Hero Header */}
            <div className="relative h-[40vh] bg-gray-800">
                <div className="absolute inset-0">
                    {series.thumbnailUrl && (
                        <img
                            src={isLocalPath(series.thumbnailUrl) ? `/api/content/series/thumbnail/${series.id}` : series.thumbnailUrl}
                            alt={series.title}
                            className="w-full h-full object-cover opacity-30 blur-sm"
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
                </div>

                <div className="container mx-auto px-4 h-full flex items-end relative z-10 pb-8">
                    <div className="flex gap-6 items-end">
                        <div className="w-40 aspect-[2/3] rounded-lg overflow-hidden shadow-2xl ring-4 ring-gray-800 hidden md:block">
                            {series.thumbnailUrl ? (
                                <img src={isLocalPath(series.thumbnailUrl) ? `/api/content/series/thumbnail/${series.id}` : series.thumbnailUrl} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-purple-900 flex items-center justify-center text-4xl font-bold text-white">
                                    {series.title.charAt(0)}
                                </div>
                            )}
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{series.title}</h1>
                            <p className="text-gray-300 max-w-2xl text-lg mb-6">{series.description}</p>
                            <div className="text-purple-400 font-semibold">
                                {totalElements} Épisodes (Page {page + 1}/{totalPages || 1})
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className="absolute right-4 bottom-8 flex gap-4">
                {adjacent.prev && (
                    <button
                        onClick={() => navigate(`/series/${adjacent.prev.id}`)}
                        className="bg-gray-700 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                    >
                        <span>←</span> Précédent
                    </button>
                )}
                {adjacent.next && (
                    <button
                        onClick={() => navigate(`/series/${adjacent.next.id}`)}
                        className="bg-gray-700 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                    >
                        Suivant <span>→</span>
                    </button>
                )}
            </div>

            {/* Episodes List */}
            <div className="container mx-auto px-4 py-8">
                <h2 className="text-2xl font-bold text-white mb-6">Épisodes</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {episodes.map((video) => (
                        <div
                            key={video.id}
                            onClick={() => navigate(`/video/${video.id}`)}
                            className="bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition-all cursor-pointer shadow-lg group"
                        >
                            <div className="aspect-video bg-gray-900 relative">
                                {video.thumbnailUrl ? (
                                    <img
                                        src={isLocalPath(video.thumbnailUrl) ? `/api/content/thumbnail/${video.id}` : video.thumbnailUrl}
                                        alt={video.title}
                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                    />
                                ) : (
                                    <video
                                        src={`/api/content/stream/${video.id}`}
                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                        muted
                                        onMouseOver={e => e.target.play()}
                                        onMouseOut={e => { e.target.pause(); e.target.currentTime = 0 }}
                                    />
                                )}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                                    <div className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                                        <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 text-white text-xs rounded font-mono">
                                    Video
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="text-white font-bold mb-1 line-clamp-1 group-hover:text-purple-400 transition-colors">
                                    {video.title}
                                </h3>
                                <p className="text-gray-400 text-sm line-clamp-2 mb-2">{video.description}</p>
                                <div className="flex items-center text-xs text-gray-500 gap-2">
                                    <span>👁️ {video.views || 0}</span>
                                    <span>👍 {video.likes || 0}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex justify-center mt-8 gap-4 pb-8">
                        <button
                            onClick={handlePrevPage}
                            disabled={page === 0}
                            className={`px-4 py-2 rounded-full ${page === 0 ? 'bg-gray-800 text-gray-600' : 'bg-purple-600 text-white hover:bg-purple-700'}`}
                        >
                            Précédent
                        </button>
                        <span className="text-white self-center">Page {page + 1} / {totalPages}</span>
                        <button
                            onClick={handleNextPage}
                            disabled={page >= totalPages - 1}
                            className={`px-4 py-2 rounded-full ${page >= totalPages - 1 ? 'bg-gray-800 text-gray-600' : 'bg-purple-600 text-white hover:bg-purple-700'}`}
                        >
                            Suivant
                        </button>
                    </div>
                )}
            </div>
        </div >
    )
}

export default SeriesDetail
