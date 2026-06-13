import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import client from '../api/client'

export default function Dashboard() {
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  function handleLogout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  useEffect(() => {
  async function fetchData() {
    try {
      const [workoutsRes, userRes] = await Promise.all([
        client.get('/workouts/'),
        client.get('/users/me')
      ])
      setWorkouts(workoutsRes.data)
      setUser(userRes.data)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }
  fetchData()
}, [])

  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'running', label: 'Running' },
    { key: 'gym', label: 'Strength' },
  ]

  const filtered = activeTab === 'all'
    ? workouts.filter(w => w.workout_type === 'running' || w.workout_type === 'gym')
    : workouts.filter(w => w.workout_type === activeTab)

  const thisWeek = workouts.filter(w => {
    const date = new Date(w.created_at)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    return date > weekAgo && (w.workout_type === 'running' || w.workout_type === 'gym')
  }).length

  function getWorkoutSummary(workout) {
    if (workout.workout_type === 'running' && workout.running_detail) {
      return `${workout.running_detail.distance_km}km · ${workout.running_detail.duration_minutes}min · ${workout.running_detail.pace_min_per_km} min/km`
    }
    if (workout.workout_type === 'gym' && workout.gym_detail) {
      return `${workout.gym_detail.exercise_name} · ${workout.gym_detail.sets}x${workout.gym_detail.reps} · ${workout.gym_detail.weight_kg}kg`
    }
    return ''
  }

  function getWorkoutIcon(type) {
    if (type === 'running') return '🏃'
    if (type === 'gym') return '🏋️'
    return '💪'
  }

  const typeStyles = {
    running: 'bg-green-500/20 text-green-400',
    gym: 'bg-purple-500/20 text-purple-400',
  }

  const typeLabels = {
    running: 'Running',
    gym: 'Strength',
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">FitTrack</h1>
        <div className="flex gap-4 items-center">
          <Link to="/log" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
            + Log Workout
          </Link>
          <Link to="/running" className="text-gray-400 hover:text-white text-sm transition">
            Running
          </Link>
          <Link to="/strength" className="text-gray-400 hover:text-white text-sm transition">
            Strength
          </Link>
          <button onClick={handleLogout} className="text-gray-400 hover:text-white text-sm transition">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">

    {user && (
      <h2 className="text-2xl font-bold mb-6">
       Hi {user.username} 👋
  </h2>
)}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-900 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Total Workouts</p>
            <p className="text-2xl font-bold">{filtered.length}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">This Week</p>
            <p className="text-2xl font-bold">{thisWeek}</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-4">
            <p className="text-gray-400 text-xs mb-1">Running</p>
            <p className="text-2xl font-bold">
              {workouts.filter(w => w.workout_type === 'running').length}
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Workout list */}
        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && filtered.length === 0 && (
          <div className="bg-gray-900 rounded-xl p-8 text-center">
            <p className="text-gray-400 mb-4">No workouts yet</p>
            <Link to="/log" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
              Log your first workout
            </Link>
          </div>
        )}

        <div className="space-y-2">
          {filtered.map(workout => (
            <div key={workout.id} className="bg-gray-900 rounded-xl px-5 py-4 flex items-center gap-4">
              <span className="text-2xl">{getWorkoutIcon(workout.workout_type)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeStyles[workout.workout_type]}`}>
                    {typeLabels[workout.workout_type]}
                  </span>
                  {workout.notes && (
                    <span className="text-gray-400 text-xs truncate">{workout.notes}</span>
                  )}
                </div>
                <p className="text-sm text-gray-300">{getWorkoutSummary(workout)}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-500">
                  {new Date(workout.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short'
                  })}
                </p>
                {workout.calories_burned && (
                  <p className="text-xs text-gray-500">{workout.calories_burned} kcal</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Progress links */}
        {filtered.length > 0 && (
          <div className="mt-6 flex gap-3">
            {(activeTab === 'all' || activeTab === 'running') && (
              <Link to="/running" className="flex-1 bg-gray-900 hover:bg-gray-800 rounded-xl p-4 text-center transition">
                <p className="text-green-400 text-sm font-medium">Running Progress →</p>
              </Link>
            )}
            {(activeTab === 'all' || activeTab === 'gym') && (
              <Link to="/strength" className="flex-1 bg-gray-900 hover:bg-gray-800 rounded-xl p-4 text-center transition">
                <p className="text-purple-400 text-sm font-medium">Strength Progress →</p>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}