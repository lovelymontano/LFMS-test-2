import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.ts'

interface Item {
  id: string
  Item_Name: string
  Category: string
  Location_Found: string
  Date_Found: string
  Status: 'Lost' | 'Found' | 'Claimed'
  Image_Url: string
}

export default function SearchAndClaimForm() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  
  // New Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8 

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('ReportedOrFound_Items')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setItems(data || [])
    } catch (error: any) {
      console.error('Error fetching items:', error.message)
    } finally {
      setLoading(false)
    }
  }

  // Pagination Logic
  const totalPages = Math.ceil(items.length / itemsPerPage)
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = items.slice(indexOfFirstItem, indexOfLastItem)

  const serifFont = { fontFamily: "'Merriweather', serif" }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Search Logic */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-12">
          <div className="text-center mb-8">
            <h1 style={serifFont} className="text-4xl font-black text-gray-800 mb-2">
              Find Lost & Found Items
            </h1>
            <p className="text-gray-400 text-sm">Search through our database of reported and claimed items</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-gray-500">Search Term</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                <input 
                  type="text" 
                  placeholder="Item name, description..." 
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:border-gray-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-gray-500">Category</label>
              <select 
                className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">Select a category</option>
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
                <option value="Documents">Documents</option>
                <option value="Apparel">Apparel</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-gray-500">Location</label>
              <select className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none">
                <option value="">Select location</option>
                <option value="Library">Library</option>
                <option value="Canteen">Canteen</option>
                <option value="ICT">ICT Building</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-gray-500">Date From</label>
              <input type="date" className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none" />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold text-gray-500">Date To</label>
              <input type="date" className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none" />
            </div>

            <div className="flex gap-4 items-end">
              <div className="flex-grow space-y-2">
                <label className="text-[11px] font-semibold text-gray-500">Report Type</label>
                <select 
                  className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">Both</option>
                  <option value="Lost">Lost</option>
                  <option value="Found">Found</option>
                </select>
              </div>
              <button className="h-[42px] px-8 bg-[#800000] text-white font-bold rounded-lg hover:bg-[#600000] transition-colors">
                Search
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-8 px-2">
          <h2 className="font-bold text-gray-800 text-sm">Search Results ({items.length} items)</h2>
          <button className="text-[11px] text-gray-500 font-medium border border-gray-200 px-6 py-2 rounded-lg bg-white">View All</button>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading items...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
            {currentItems.map((item) => (
              <div key={item.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full">
                <div className="h-48 overflow-hidden">
                  <img 
                    src={item.Image_Url || 'https://via.placeholder.com/400x300?text=No+Image'} 
                    alt={item.Item_Name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="p-6 flex flex-col flex-grow text-center">
                  <h3 style={serifFont} className="font-bold text-gray-800 text-lg mb-2">{item.Item_Name}</h3>
                  <div className="text-[12px] text-gray-500 space-y-1 mb-4 flex-grow">
                    <p>Category: {item.Category}</p>
                    <p>Location: {item.Location_Found.split(':')[0]}</p>
                    <p>{item.Status === 'Lost' ? 'Lost on' : 'Found on'}: {item.Date_Found}</p>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <span className={`text-[10px] font-bold px-4 py-1 rounded-full border ${
                      item.Status === 'Claimed' 
                      ? 'text-blue-500 border-blue-200 bg-blue-50' 
                      : 'text-red-500 border-red-200 bg-red-50'
                    }`}>
                      {item.Status === 'Found' ? 'Reported' : item.Status}
                    </span>
                    <button 
                      disabled={item.Status === 'Claimed'}
                      className={`w-full py-1 text-[11px] font-medium transition-colors ${
                        item.Status === 'Claimed' 
                        ? 'text-gray-300 cursor-not-allowed' 
                        : 'text-gray-600 hover:text-black'
                      }`}
                    >
                      {item.Status === 'Claimed' ? 'Item Claimed' : 'Claim Item'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Updated Pagination Section with Logic */}
        <div className="flex justify-center items-center mt-16">
          <div className="flex items-center gap-6 bg-white px-8 py-3 rounded-md shadow-sm border border-gray-100">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`flex items-center gap-2 transition-colors ${
                currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Previous</span>
            </button>
            
            <div className="flex items-center gap-4">
              {[...Array(totalPages)].map((_, index) => (
                <button 
                  key={index + 1}
                  onClick={() => setCurrentPage(index + 1)}
                  className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${
                    currentPage === index + 1 
                    ? 'bg-[#800000] text-white shadow-md' 
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              className={`flex items-center gap-2 transition-colors ${
                (currentPage === totalPages || totalPages === 0) ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="text-sm font-medium">Next</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}