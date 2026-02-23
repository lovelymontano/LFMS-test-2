import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase.ts'
import type { User } from '@supabase/supabase-js'
import { Outlet, useLocation, Link } from 'react-router-dom'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  const location = useLocation()
  const isAuthPage = ['/login', '/signup'].includes(location.pathname)
  
  // Detect if we are on an admin route to swap the Nav/Footer labels
  const isAdminRoute = location.pathname.startsWith('/admin')

  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setIsAdmin(user?.user_metadata?.role === 'admin')
      setLoading(false)
    }
    loadUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null
      setUser(currentUser)
      setIsAdmin(currentUser?.user_metadata?.role === 'admin')
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin h-8 w-8 border-4 border-[#800000] border-t-transparent rounded-full"></div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed relative flex flex-col font-sans"
      style={{ backgroundImage: `url('/images/sorsu-building.png')` }}
    >
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[2px] z-0"></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        
        {!isAuthPage && (
          <header className="fixed top-0 left-0 right-0 bg-[#800000] text-white py-2 px-4 shadow-lg z-50">
            <div className="max-w-[98%] mx-auto flex items-center justify-between">
              
              <div className="flex-1 flex items-center">
                <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition">
                  <img 
                    src="/images/sorsu-logo.png" 
                    alt="SorSU Logo" 
                    className="h-10 w-auto object-contain"
                  />
                  <span className="text-sm font-bold tracking-tight hidden lg:block">
                    SorSU Lost & Found
                  </span>
                </Link>
              </div>

              {/* NAV LINKS: Conditional based on isAdminRoute */}
              <nav className="flex items-center gap-4 sm:gap-8 text-[11px] sm:text-[13px] font-medium tracking-wide">
                {isAdminRoute ? (
                  <>
                    <Link to="/" className="hover:opacity-75 transition">Home</Link>
                    <Link to="/admin/users" className="hover:opacity-75 transition">User Management</Link>
                    <Link to="/admin/reports" className="hover:opacity-75 transition">Report Management</Link>
                    <Link to="/admin" className="hover:opacity-75 transition font-bold border-b border-white">Admin Dashboard</Link>
                  </>
                ) : (
                  <>
                    <Link to="/" className="hover:opacity-75 transition">Home</Link>
                    <Link to="/report" className="hover:opacity-75 transition">Report Item</Link>
                    <Link to="/search-items" className="hover:opacity-75 transition">Search Items</Link>
                    <Link to={isAdmin ? "/admin" : "/dashboard"} className="hover:opacity-75 transition">Dashboard</Link>
                  </>
                )}
              </nav>

              <div className="flex-1 flex justify-end items-center gap-4">
                {user && (
                  <>
                    <Link to="/notifications" className="relative p-1 hover:bg-white/10 rounded-full transition group">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                      </svg>
                      <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-blue-400 border-2 border-[#800000] rounded-full"></span>
                    </Link>

                    <div className="w-8 h-8 rounded-full bg-[#ba68c8] flex items-center justify-center text-[10px] font-bold border border-white/20 hidden sm:flex">
                      {user.email?.substring(0, 2).toUpperCase()}
                    </div>
                    <button 
                      onClick={handleSignOut}
                      className="flex items-center gap-1 text-[11px] font-bold hover:text-gray-200 transition uppercase"
                    >
                      <span className="hidden sm:inline">Logout</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                    </button>
                  </>
                )}
              </div>
            </div>
          </header>
        )}

        <main className={`flex-grow ${!isAuthPage ? 'pt-20 pb-10' : ''}`}>
          <Outlet />
        </main>

        {!isAuthPage && (
          <footer className="bg-[#fdf37c] text-[#7a7a7a] py-12 w-full">
            <div className="max-w-[98%] mx-auto px-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                <div>
                  <h3 className="text-[#3C82F5] font-extrabold text-[12px] uppercase mb-4 tracking-[0.2em]">Sorsu Lost & Found</h3>
                  <p className="text-[11px] leading-relaxed max-w-[200px]">
                    The official lost and found tracking system of Sorsogon State University.
                  </p>
                </div>

                <div>
                  <h3 className="text-[#3C82F5] font-extrabold text-[12px] uppercase mb-4 tracking-[0.2em]">Quick Links</h3>
                  <ul className="text-[11px] flex flex-col gap-2 font-medium">
                    {isAdminRoute ? (
                      <>
                        <li><Link to="/" className="hover:text-black">Home</Link></li>
                        <li><Link to="/admin/users" className="hover:text-black">User Management</Link></li>
                        <li><Link to="/admin/reports" className="hover:text-black">Report Management</Link></li>
                        <li><Link to="/admin" className="hover:text-black">Admin Dashboard</Link></li>
                      </>
                    ) : (
                      <>
                        <li><Link to="/" className="hover:text-black">Home</Link></li>
                        <li><Link to="/report" className="hover:text-black">Report Item</Link></li>
                        <li><Link to="/search-items" className="hover:text-black">Search Items</Link></li>
                        <li><Link to={isAdmin ? "/admin" : "/dashboard"} className="hover:text-black">Dashboard</Link></li>
                      </>
                    )}
                  </ul>
                </div>

                <div>
                  <h3 className="text-[#3C82F5] font-extrabold text-[12px] uppercase mb-4 tracking-[0.2em]">Contact</h3>
                  <div className="text-[11px] leading-relaxed flex flex-col gap-1">
                    <p>Guard House, SSU Bulan Campus</p>
                    <p>lostandfound@ssubulan.edu.ph</p>
                    <p>(056) 555-1234</p>
                  </div>
                </div>

                <div className="flex flex-col items-start lg:items-end">
                  <h3 className="text-[#3C82F5] font-extrabold text-[12px] uppercase mb-4 tracking-[0.2em]">Connect</h3>
                  <div className="flex gap-4">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="hover:text-black cursor-pointer"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hover:text-black cursor-pointer"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hover:text-black cursor-pointer"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                  </div>
                </div>
              </div>

              <div className="border-t border-black/10 pt-8 flex flex-col md:flex-row justify-between items-center text-[11px] font-medium">
                <p>© 2025 SorSU Lost and Found System. All rights reserved.</p>
                <div className="flex gap-8 mt-4 md:mt-0">
                  <Link to="/privacy" className="hover:text-black">Privacy</Link>
                  <Link to="/policy" className="hover:text-black">Policy</Link>
                  <Link to="/terms" className="hover:text-black">Terms of Service</Link>
                </div>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  )
}

export default App