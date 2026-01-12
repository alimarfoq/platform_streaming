import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [content, setContent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchLikedContent()
    } else {
      setLoading(false)
    }
  }, [user])

  const fetchLikedContent = async () => {
    try {
      // Fetch only liked content
      const response = await axios.get(`/api/content/liked/${user.userId}`)
      console.log('Liked content fetched:', response.data)
      setContent(response.data)
    } catch (error) {
      console.error('Error fetching liked content:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-white">Loading...</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Mes Vidéos Aimées</h1>
      <div className="text-white mb-4">
        Bienvenue, {user?.username}! Voici les vidéos que vous avez aimées.
      </div>

      {content.length === 0 && (
        <div className="text-gray-400 py-10 text-center">
          Vous n'avez pas encore aimé de vidéos.
          <button
            onClick={() => navigate('/')}
            className="ml-2 text-purple-400 hover:underline"
          >
            Découvrir du contenu
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {content.map((item) => (
          <div key={item.id} className="bg-gray-800 rounded-lg p-4 flex flex-col">
            <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
            <div className="aspect-video mb-4">
              <video
                controls
                className="w-full h-full rounded-lg bg-black"
                src={`/api/content/stream/${item.id}`}
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <p className="text-gray-300 mb-4 flex-grow">{item.description}</p>
            <div className="mt-2 text-sm text-gray-400">
              Views: {item.views} | Likes: {item.likes}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Dashboard





