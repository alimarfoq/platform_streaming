import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'

const PopularCarousel = ({ videos }) => {
    const [currentIndex, setCurrentIndex] = useState(0)
    const navigate = useNavigate()

    useEffect(() => {
        if (!videos || videos.length === 0) return

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % videos.length)
        }, 5000) // Auto-advance every 5 seconds

        return () => clearInterval(timer)
    }, [videos])

    if (!videos || videos.length === 0) {
        return null
    }

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length)
    }

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % videos.length)
    }

    const currentVideo = videos[currentIndex]

    const handleVideoClick = () => {
        navigate(`/video/${currentVideo.id}`)
    }

    return (
        <div className="relative w-full mb-8">
            <div className="relative h-96 bg-gradient-to-r from-purple-900 to-indigo-900 rounded-xl overflow-hidden shadow-2xl cursor-pointer group">
                {/* Video Background */}
                <video
                    key={currentVideo.id}
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                    src={`/api/content/stream/${currentVideo.id}`}
                    muted
                    autoPlay
                    loop
                />

                {/* Overlay Content */}
                <div className="relative z-10 h-full flex items-center px-12" onClick={handleVideoClick}>
                    <div className="max-w-2xl">
                        <div className="inline-block px-4 py-1 bg-red-600 text-white text-sm font-bold rounded-full mb-4">
                            🔥 POPULAIRE
                        </div>
                        <h2 className="text-5xl font-bold text-white mb-4 drop-shadow-lg">
                            {currentVideo.title}
                        </h2>
                        <p className="text-gray-200 text-lg mb-6 line-clamp-2">
                            {currentVideo.description}
                        </p>
                        <div className="flex items-center gap-6 mb-6">
                            <div className="flex items-center gap-6 text-white text-sm">
                                <span className="flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                    </svg>
                                    {currentVideo.views.toLocaleString()} vues
                                </span>
                                <span className="flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                                    </svg>
                                    {currentVideo.likes.toLocaleString()} likes
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={handleVideoClick}
                            className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-all transform hover:scale-105 flex items-center gap-3"
                        >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                            </svg>
                            Regarder maintenant
                        </button>
                    </div>
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                {/* Navigation Arrows */}
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        goToPrevious()
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all"
                    aria-label="Previous"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        goToNext()
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all"
                    aria-label="Next"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </button>

                {/* Dot Indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                    {videos.map((_, index) => (
                        <button
                            key={index}
                            onClick={(e) => {
                                e.stopPropagation()
                                setCurrentIndex(index)
                            }}
                            className={`w-2 h-2 rounded-full transition-all ${index === currentIndex ? 'bg-white w-8' : 'bg-white/50'
                                }`}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

PopularCarousel.propTypes = {
    videos: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.number.isRequired,
            title: PropTypes.string.isRequired,
            description: PropTypes.string,
            views: PropTypes.number,
            likes: PropTypes.number,
        })
    ).isRequired,
}

export default PopularCarousel
