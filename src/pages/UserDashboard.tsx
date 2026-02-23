import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.ts'
import { useNavigate, Link } from 'react-router-dom' // Added Link import

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalReported: 0,
    activeLost: 0,
    itemsClaimed: 0,
    openClaims: 0,
  })
  const [recentItems, setRecentItems] = useState<any[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    const getDashboardData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        navigate('/login')
        return
      }
      setUser(user)
      try {
        const [total, lost, claimed] = await Promise.all([
          supabase.from('items').select('*', { count: 'exact', head: true }),
          supabase.from('items').select('*', { count: 'exact', head: true }).eq('Status', 'Lost'),
          supabase.from('items').select('*', { count: 'exact', head: true }).eq('Status', 'Claimed')
        ])

        setStats({
          totalReported: total.count || 0,
          activeLost: lost.count || 0,
          itemsClaimed: claimed.count || 0,
          openClaims: 0,
        })

        const { data: items } = await supabase
          .from('items')
          .select('*')
          .order('Created_At', { ascending: false })
          .limit(6)

        if (items) setRecentItems(items)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }
    getDashboardData()
  }, [navigate])

  if (loading) return null;

  const serifFont = { fontFamily: "'Merriweather', serif" };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-6xl bg-white rounded-xl shadow-2xl p-8 md:p-12 border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-start mb-12">
            <div className="w-full">
              <h1 style={serifFont} className="text-3xl md:text-4xl font-black text-[#171A1F] leading-tight mb-2">
                Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'User'}!
              </h1>
              <div className="h-[1px] w-full bg-gray-100 mt-6 mb-10"></div>
              <h2 style={serifFont} className="text-2xl font-bold text-gray-800">Your Dashboard at a Glance</h2>
            </div>
            {/* Updated Notification Icon wrapper */}
            <Link 
              to="/notifications" 
              className="text-[#565D6D] mt-4 ml-4 relative hover:text-[#800000] transition-colors"
            >
               <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#800000] border-2 border-white rounded-full"></div>
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
               </svg>
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <StatCard label="Total Items Reported" value={stats.totalReported} sub="All items submitted to the system." />
            <StatCard label="Active Items Lost" value={stats.activeLost} sub="Items currently awaiting discovery." />
            <StatCard label="Items Claimed" value={stats.itemsClaimed} sub="Items successfully returned to owners." />
            <StatCard label="Open Claims" value={stats.openClaims} sub="Claims pending verification." />
          </div>

          {/* Recent Items Section */}
          <div className="mb-12">
            <div className="flex justify-between items-center mb-8">
              <h2 style={serifFont} className="text-2xl font-bold text-gray-800">Browse Lost and Found Items</h2>
              <button onClick={() => navigate('/search')} className="px-6 py-2 border border-gray-200 rounded text-gray-400 font-sans hover:bg-gray-50 transition text-sm">
                View All
              </button>
            </div>

            {recentItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentItems.map((item) => (
                  <div key={item.Id} className="flex items-center p-4 bg-white border border-gray-100 rounded-lg hover:shadow-md transition-shadow">
                    <div className="w-20 h-20 bg-gray-50 rounded overflow-hidden flex-shrink-0">
                      {item.Image_Url ? (
                        <img src={item.Image_Url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-300 font-bold uppercase text-center p-2">No Image</div>
                      )}
                    </div>
                    <div className="ml-4 flex-grow overflow-hidden">
                      <h3 className="font-bold text-[#171A1F] text-sm truncate">{item.Item_Name}</h3>
                      <p className="text-[11px] text-[#565D6D] mt-0.5">
                        {item.Category || 'General'} • {item.Created_At ? new Date(item.Created_At).toLocaleDateString() : 'Recent'}
                      </p>
                      <span className={`inline-block mt-2 px-3 py-0.5 text-[10px] font-bold rounded-full ${
                        item.Status === 'Found' ? 'bg-[#0BDA0B]/10 text-[#0BDA0B]' :
                        item.Status === 'Claimed' ? 'bg-[#2272CE]/10 text-[#2272CE]' : 'bg-[#B97778]/10 text-[#B97778]'
                      }`}>
                        {item.Status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                <p className="text-[#565D6D] font-sans text-sm">No recent items reported in Bulan Campus.</p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
            <button
              onClick={() => navigate('/report')}
              className="w-full sm:w-auto px-10 py-3 bg-[#800000] text-white font-bold rounded shadow-lg hover:bg-[#600000] transition-colors"
            >
              Report a New Item
            </button>
            <button
              onClick={() => navigate('/search')}
              className="w-full sm:w-auto px-10 py-3 bg-[#F3F4F6] text-[#171A1F] font-bold rounded transition-all hover:bg-gray-200"
            >
              Search for Items
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string, value: number, sub: string }) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm transition-all hover:shadow-md">
      <p className="text-xs font-bold text-[#171A1F] mb-6 opacity-80 tracking-tight">{label}</p>
      <p className="text-5xl font-light text-[#B97778] mb-4">{value}</p>
      <p className="text-[10px] text-[#565D6D] font-sans tracking-tight leading-relaxed">{sub}</p>
    </div>
  )
}