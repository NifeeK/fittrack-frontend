import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import client from '../api/client'

export default function RunningProgress() {
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeChart, setActiveChart] = useState('pace')

  useEffect(() => {
    async function fetchWorkouts() {
      try {
        const response = await client.get('/workouts/')
        const running = response.data
          .filter(w => w.workout_type === 'running' && w.running_detail)
          .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        setWorkouts(running)
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    fetchWorkouts()
  }, [])

  const chartData = workouts.map(w => ({
    date: new Date(w.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    pace: w.running_detail.pace_min_per_km,
    distance: w.running_detail.distance_km,
    avg_hr: w.running_detail.avg_heart_rate,
    duration: w.running_detail.duration_minutes,
  }))

  const charts = [
    { key: 'pace', label: 'Pace', unit: 'min/km', colour: '#22c55e' },
    { key: 'distance', label: 'Distance', unit: 'km', colour: '#3b82f6' },
    { key: 'avg_hr', label: 'Heart Rate', unit: 'bpm', colour: '#ef4444' },
  ]

  const totalDistance = workouts.reduce((sum, w) => sum + w.running_detail.distance_km, 0)
  const avgPace = workouts.length
    ? (workouts.reduce((sum, w) => sum + w.running_detail.pace_min_per_km, 0) / workouts.length).toFixed(2)
    : 0
  const bestPace = workouts.length
    ? Math.min(...workouts.map(w => w.running_detail.pace_min_per_km)).toFixed(2)
    : 0

  const active = charts.find(c => c.key === activeChart)

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">FitTrack</h1>
        <Link to="/" className="text-gray-400 hover:text-white text-sm transition">
          ← Back
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">🏃 Running Progress</h2>

        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && workouts.length === 0 && (
          <div className="bg-gray-900 rounded-xl p-8 text-center">
            <p className="text-gray-400 mb-4">No running workouts yet</p>
            <Link to="/log" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
              Log your first run
            </Link>
          </div>
        )}

        {!loading && workouts.length > 0 && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Total Distance</p>
                <p className="text-2xl font-bold">{totalDistance.toFixed(1)}km</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Avg Pace</p>
                <p className="text-2xl font-bold">{avgPace}</p>
                <p className="text-gray-500 text-xs">min/km</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Best Pace</p>
                <p className="text-2xl font-bold">{bestPace}</p>
                <p className="text-gray-500 text-xs">min/km</p>
              </div>
            </div>

            {/* Chart selector */}
            <div className="flex gap-2 mb-4">
              {charts.map(chart => (
                <button
                  key={chart.key}
                  onClick={() => setActiveChart(chart.key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    activeChart === chart.key
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-900 text-gray-400 hover:text-white'
                  }`}
                >
                  {chart.label}
                </button>
              ))}
            </div>

            {/* Chart */}
            <div className="bg-gray-900 rounded-xl p-6">
              <p className="text-sm text-gray-400 mb-4">
                {active.label} over time ({active.unit})
              </p>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Line
                    type="monotone"
                    dataKey={active.key}
                    stroke={active.colour}
                    strokeWidth={2}
                    dot={{ fill: active.colour, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Run history */}
            <h3 className="text-lg font-semibold mt-8 mb-4">Run History</h3>
            <div className="space-y-2">
              {[...workouts].reverse().map(w => (
                <div key={w.id} className="bg-gray-900 rounded-xl px-5 py-4 flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                        {w.running_detail.run_type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300">
                      {w.running_detail.distance_km}km · {w.running_detail.duration_minutes}min · {w.running_detail.pace_min_per_km} min/km
                    </p>
                    {w.running_detail.avg_heart_rate && (
                      <p className="text-xs text-gray-500">❤️ {w.running_detail.avg_heart_rate} avg / {w.running_detail.max_heart_rate} max bpm</p>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(w.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}