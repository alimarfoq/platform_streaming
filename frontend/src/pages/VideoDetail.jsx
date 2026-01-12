import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const VideoDetail = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()
    const [video, setVideo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [relatedVideos, setRelatedVideos] = useState([])
    const [liked, setLiked] = useState(false)
    const [adjacent, setAdjacent] = useState({ prev: null, next: null })
    const viewIncremented = useRef(false)

    const isLocalPath = (path) => {
        return path && !path.startsWith('http') && (path.includes(':') || path.startsWith('/') || path.startsWith('\\'));
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch video details
                const response = await axios.get(`/api/content/${id}`)
                setVideo(response.data)

                // Check if liked (if user logged in)
                if (user) {
                    try {
                        const likeRes = await axios.get(`/api/content/${id}/check-like?userId=${user.userId}`)
                        setLiked(likeRes.data)
                    } catch (e) { console.error("Error checking like status", e) }
                }

                // Fetch adjacent episodes if part of a series
                if (response.data.series) {
                    try {
                        const episodesRes = await axios.get(`/api/content/series/${response.data.series.id}/episodes?size=100&sort=title`)
                        const episodes = episodesRes.data.content || episodesRes.data
                        const currentIndex = episodes.findIndex(e => e.id === Number(id))
                        if (currentIndex !== -1) {
                            setAdjacent({
                                prev: currentIndex > 0 ? episodes[currentIndex - 1] : null,
                                next: currentIndex < episodes.length - 1 ? episodes[currentIndex + 1] : null
                            })
                        }
                    } catch (e) {
                        console.error("Error fetching adjacent episodes", e)
                    }
                }
            } catch (error) {
                console.error('Error fetching video:', error)
            } finally {
                setLoading(false)
            }
        }

        const fetchRecommendations = async () => {
            try {
                const response = await axios.get(`/api/content/${id}/recommendations`)
                setRelatedVideos(response.data)
            } catch (error) {
                console.error('Error fetching recommendations:', error)
            }
        }

        const incrementView = async () => {
            if (viewIncremented.current) return;
            viewIncremented.current = true;

            try {
                const token = localStorage.getItem('token');
                const userIdParam = user ? `?userId=${user.userId}` : '';
                await axios.put(`/api/content/${id}/view${userIdParam}`, {}, {
                    headers: user ? { Authorization: `Bearer ${token}` } : {}
                })
            } catch (e) {
                console.error("Error incrementing view", e)
            }
        }

        fetchData()
        fetchRecommendations()
        incrementView()
    }, [id, user])

    const handleLike = async () => {
        if (!user) return alert("Veuillez vous connecter pour aimer une vidéo")
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`/api/content/${id}/like?userId=${user.userId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setVideo(prev => ({ ...prev, likes: res.data.likes }))
            setLiked(!liked)
        } catch (error) {
            console.error('Error toggling like:', error)
        }
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-screen">
                <div className="text-white text-xl">Chargement...</div>
            </div>
        )
    }

    if (!video) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <h2 className="text-2xl text-white mb-4">Vidéo non trouvée</h2>
                <button
                    onClick={() => navigate('/')}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                    Retour à l'accueil
                </button>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Retour
            </button>

            {/* Video Player Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="bg-gray-900 rounded-xl overflow-hidden shadow-2xl">
                        <video
                            className="w-full aspect-video"
                            src={`/api/content/stream/${video.id}`}
                            controls
                            autoPlay
                        >
                            Votre navigateur ne supporte pas la vidéo.
                        </video>
                    </div>

                    {/* Video Info */}
                    <div className="mt-6">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-2">{video.title}</h1>
                                <div className="flex items-center gap-4 text-gray-400">
                                    <span className="flex items-center gap-1">
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                        </svg>
                                        {video.views?.toLocaleString() || 0} vues
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                        </svg>
                                        {video.likes?.toLocaleString() || 0} likes
                                    </span>
                                    <span className="px-3 py-1 bg-purple-600 text-white text-sm rounded-full">
                                        {video.type}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={handleLike}
                                className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${liked ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                            >
                                <svg className="w-5 h-5" fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                                {liked ? 'Aimé' : "J'aime"}
                            </button>
                        </div>

                        {/* Episode Navigation */}
                        {(adjacent.prev || adjacent.next) && (
                            <div className="flex justify-between mb-6 border-b border-gray-800 pb-6">
                                {adjacent.prev ? (
                                    <button onClick={() => navigate(`/video/${adjacent.prev.id}`)} className="text-purple-400 hover:text-purple-300 flex items-center gap-2">
                                        ← Épisode Précédent
                                    </button>
                                ) : <div />}
                                {adjacent.next && (
                                    <button onClick={() => navigate(`/video/${adjacent.next.id}`)} className="text-purple-400 hover:text-purple-300 flex items-center gap-2">
                                        Épisode Suivant →
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="bg-gray-800 rounded-lg p-6">
                            <h3 className="text-white font-bold mb-2">Description</h3>
                            <p className="text-gray-300">{video.description || 'Aucune description disponible.'}</p>
                        </div>
                    </div>
                </div>

                {/* Related Videos Sidebar */}
                <div className="lg:col-span-1">
                    <h3 className="text-xl font-bold text-white mb-4">Vidéos suggérées</h3>
                    <div className="space-y-4">
                        {relatedVideos.length === 0 && <p className="text-gray-500 italic">Aucune recommandation pour le moment.</p>}
                        {relatedVideos.map((related) => (
                            <div
                                key={related.id}
                                onClick={() => navigate(`/video/${related.id}`)}
                                className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:bg-gray-700 transition-colors"
                            >
                                <div className="flex gap-3">
                                    <div className="w-40 h-24 bg-gray-900 relative flex-shrink-0">
                                        {related.thumbnailUrl ? (
                                            <img
                                                src={isLocalPath(related.thumbnailUrl) ? `/api/content/thumbnail/${related.id}` : related.thumbnailUrl}
                                                alt={related.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <video
                                                className="w-full h-full object-cover"
                                                src={`/api/content/stream/${related.id}#t=0.1`}
                                            />
                                        )}
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/0 transition-colors">
                                            <svg className="w-8 h-8 text-white opacity-80" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="flex-1 p-2">
                                        <h4 className="text-white font-medium text-sm line-clamp-2 mb-1">
                                            {related.title}
                                        </h4>
                                        <p className="text-gray-400 text-xs">
                                            {related.views?.toLocaleString() || 0} vues
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default VideoDetail
