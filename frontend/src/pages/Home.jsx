import { useEffect, useState } from 'react'
import axios from 'axios'
import PopularCarousel from '../components/PopularCarousel'
import SeriesList from '../components/SeriesList'

const Home = () => {
  const [popularVideos, setPopularVideos] = useState([])

  useEffect(() => {
    fetchPopularVideos()
  }, [])

  const fetchPopularVideos = async () => {
    try {
      const response = await axios.get('/api/content/popular')
      setPopularVideos(response.data)
    } catch (error) {
      console.error('Error fetching popular videos:', error)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section with Popular Carousel */}
      {popularVideos.length > 0 && (
        <PopularCarousel videos={popularVideos} />
      )}

      {/* Series List - Now shows ALL content */}
      <SeriesList />
    </div>
  )
}

export default Home

