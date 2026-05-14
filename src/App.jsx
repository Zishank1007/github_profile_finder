import { useState } from "react"

function App() {
  const [username, setUsername] = useState("")
  const [profile, setProfile] = useState(null)
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const searchUser = async () => {
    if (!username.trim()) return

    setLoading(true)
    setError("")
    setProfile(null)
    setRepos([])

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${username}`),
        fetch(`https://api.github.com/users/${username}/repos?sort=stars&per_page=6`)
      ])

      if (!userRes.ok) throw new Error("User not found")

      const userData = await userRes.json()
      const reposData = await reposRes.json()

      setProfile(userData)
      setRepos(Array.isArray(reposData) ? reposData : [])
    } catch (err) {
      setError("No user found. Please check the username and try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") searchUser()
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center py-14 px-4">

      {/* Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-3 mb-2">
          <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          <h1 className="text-3xl font-bold tracking-tight">GitHub Profile Finder</h1>
        </div>
        <p className="text-gray-400 text-sm">Search any GitHub user and explore their profile</p>
      </div>

      {/* Search */}
      <div className="flex gap-2 w-full max-w-lg mb-10">
        <input
          type="text"
          placeholder="Enter GitHub username..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition text-sm"
        />
        <button
          onClick={searchUser}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl font-semibold text-sm transition"
        >
          {loading ? "..." : "Search"}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center gap-3 mt-4">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 text-sm">Fetching profile...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-300 px-5 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Profile Card */}
      {profile && (
        <div className="w-full max-w-lg space-y-4">

          {/* Main Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">

            {/* Top row */}
            <div className="flex items-start gap-5 mb-5">
              <img
                src={profile.avatar_url}
                alt={profile.login}
                className="w-20 h-20 rounded-full border-2 border-blue-500 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold truncate">{profile.name || profile.login}</h2>
                <a
                  href={profile.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 text-sm hover:underline"
                >
                  @{profile.login}
                </a>
                {profile.bio && (
                  <p className="text-gray-400 text-sm mt-2 leading-relaxed">{profile.bio}</p>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { label: "Repos", value: profile.public_repos },
                { label: "Followers", value: profile.followers },
                { label: "Following", value: profile.following },
              ].map((stat) => (
                <div key={stat.label} className="bg-gray-800 rounded-xl py-3 text-center">
                  <p className="text-lg font-bold text-blue-400">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Meta info */}
            <div className="space-y-2 text-sm text-gray-400">
              {profile.location && (
                <div className="flex items-center gap-2">
                  <span>📍</span><span>{profile.location}</span>
                </div>
              )}
              {profile.company && (
                <div className="flex items-center gap-2">
                  <span>🏢</span><span>{profile.company}</span>
                </div>
              )}
              {profile.blog && (
                <div className="flex items-center gap-2">
                  <span>🔗</span>
                  <a href={profile.blog} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate">
                    {profile.blog}
                  </a>
                </div>
              )}
              {profile.twitter_username && (
                <div className="flex items-center gap-2">
                  <span>🐦</span>
                  <a href={`https://twitter.com/${profile.twitter_username}`} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
                    @{profile.twitter_username}
                  </a>
                </div>
              )}
            </div>

          </div>

          {/* Top Repos */}
          {repos.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Top Repositories
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {repos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-xl p-4 transition block"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-blue-400 truncate">{repo.name}</p>
                      <div className="flex items-center gap-1 text-yellow-400 text-xs shrink-0">
                        <span>⭐</span>
                        <span>{repo.stargazers_count}</span>
                      </div>
                    </div>
                    {repo.description && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{repo.description}</p>
                    )}
                    {repo.language && (
                      <span className="inline-block mt-2 text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">
                        {repo.language}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* View Full Profile Button */}
          <a
            href={profile.html_url}
            target="_blank"
            rel="noreferrer"
            className="block w-full text-center py-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl text-sm font-semibold transition"
          >
            View Full Profile on GitHub →
          </a>

        </div>
      )}

    </div>
  )
}

export default App
