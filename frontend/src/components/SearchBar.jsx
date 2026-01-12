import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'

const SearchBar = ({ onSearch, placeholder = "Rechercher des vidéos..." }) => {
    const [query, setQuery] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    useEffect(() => {
        // Debounce search - wait 500ms after user stops typing
        setIsLoading(true)
        const timer = setTimeout(() => {
            onSearch(query)
            setIsLoading(false)
        }, 500)

        return () => clearTimeout(timer)
    }, [query, onSearch])

    const handleClear = () => {
        setQuery('')
    }

    return (
        <div className="relative w-full max-w-2xl mx-auto mb-8">
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-6 py-4 pr-24 text-white bg-gray-800 border-2 border-gray-700 rounded-full focus:border-purple-500 focus:outline-none transition-all placeholder-gray-400"
                />

                {/* Search Icon */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {isLoading && (
                        <div className="animate-spin h-5 w-5 border-2 border-purple-500 border-t-transparent rounded-full" />
                    )}
                    {query && !isLoading && (
                        <button
                            onClick={handleClear}
                            className="text-gray-400 hover:text-white transition-colors"
                            aria-label="Clear search"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {/* Search hint */}
            {query && (
                <div className="absolute top-full mt-2 text-sm text-gray-400">
                    Recherche: <span className="text-purple-400 font-medium">{query}</span>
                </div>
            )}
        </div>
    )
}

SearchBar.propTypes = {
    onSearch: PropTypes.func.isRequired,
    placeholder: PropTypes.string,
}

export default SearchBar
