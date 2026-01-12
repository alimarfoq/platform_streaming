import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const History = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [history, setHistory] = useState([])
    const [loading, setLoading] = useState(true)

    const isLocalPath = (path) => {
        return path && !path.startsWith('http') && (path.includes(':') || path.startsWith('/') || path.startsWith('\\'));
    };

    useEffect(() => {
        if (!user) {
            navigate('/login')
            return
        }
        fetchHistory()
    }, [user, navigate])

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`/api/content/history/${user.userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setHistory(response.data)
        } catch (error) {
            console.error('Error fetching history:', error)
        } finally {
            setLoading(false)
        }
    }

    const clearHistory = async () => {
        if (window.confirm("Voulez-vous vraiment supprimer tout votre historique ?")) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`/api/content/history/${user.userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
                setHistory([])
            } catch (error) {
                console.error('Error clearing history:', error)
            }
        }
    }

    const removeFromHistory = async (contentId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/content/history/${user.userId}/${contentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setHistory(history.filter(item => item.id !== contentId))
        } catch (error) {
            console.error('Error removing from history:', error)
        }
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-screen text-white">
                Chargement...
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white">Historique de lecture</h1>
                {history.length > 0 && (
                    <button
                        onClick={clearHistory}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                    >
                        Tout supprimer
                    </button>
                )}
            </div>

            {history.length === 0 ? (
                <div className="text-center py-12 bg-gray-800 rounded-lg">
                    <p className="text-gray-400 text-lg mb-4">Votre historique est vide.</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                    >
                        Découvrir des vidéos
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    {history.map((video) => (
                        <div key={video.id} className="bg-gray-800 rounded-xl overflow-hidden group relative">
                            <div
                                className="cursor-pointer"
                                onClick={() => navigate(`/video/${video.id}`)}
                            >
                                <div className="aspect-video bg-gray-900 relative">
                                    {video.thumbnailUrl ? (
                                        <img
                                            src={isLocalPath(video.thumbnailUrl) ? `/api/content/thumbnail/${video.id}` : video.thumbnailUrl}
                                            alt={video.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <svg className="w-12 h-12 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="text-white font-semibold truncate mb-1">{video.title}</h3>
                                    <p className="text-gray-400 text-sm">{video.views} vues</p>
                                </div>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    removeFromHistory(video.id)
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                title="Supprimer de l'historique"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <p className="mt-12 text-gray-500 text-sm text-center italic border-t border-gray-800 pt-4">
                L'historique affiche les 5 dernières vidéos regardées.
            </p>
        </div>
    )
}

export default History
