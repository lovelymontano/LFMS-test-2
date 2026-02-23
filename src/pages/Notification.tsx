import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  time: string;
  status: 'Unread' | 'Read';
}

export default function Notification() {
  const navigate = useNavigate();
  const [notifications] = useState<NotificationItem[]>([
    {
      id: 1,
      title: 'New Report Submitted',
      message: 'You submitted a report for a lost wallet.',
      time: '2 hours ago',
      status: 'Unread',
    },
    {
      id: 2,
      title: 'Item Status Update',
      message: 'Your claimed item (Laptop) is ready for pickup.',
      time: 'Yesterday',
      status: 'Unread',
    },
    {
      id: 3,
      title: 'Feedback Received',
      message: 'You received new feedback on your recent claim.',
      time: '3 days ago',
      status: 'Read',
    },
    {
      id: 4,
      title: 'System Maintenance Alert',
      message: 'Scheduled maintenance for 2 AM tomorrow.',
      time: 'Last week',
      status: 'Read',
    },
  ]);

  const serifFont = { fontFamily: "'Merriweather', serif" };

  return (
    <div className="min-h-screen flex flex-col relative">
      <main className="flex-grow flex items-center justify-center py-16 px-4 z-10">
        {/* max-w-6xl to match Homepage/Dashboard size */}
        <div className="w-full max-w-6xl bg-white rounded-xl shadow-2xl p-8 md:p-12 border border-gray-100">
          
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center mb-4">
              {/* Only the arrow is clickable */}
              <button 
                onClick={() => navigate(-1)}
                className="text-[#171A1F] hover:text-[#800000] transition-colors text-4xl mr-4 font-light leading-none"
              >
                ‹
              </button>
              {/* Title is not clickable */}
              <h1 style={serifFont} className="text-3xl md:text-4xl font-black tracking-tight text-[#171A1F]">
                Notifications
              </h1>
            </div>
            <p className="text-gray-500 text-sm ml-10">View updates and alerts for your reports.</p>
          </div>

          {/* Search and Filter Row */}
          <div className="flex gap-4 mb-10 ml-10">
            <div className="relative flex-grow">
              <input 
                type="text" 
                placeholder="Search notifications..." 
                className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#800000]"
              />
              <svg className="w-4 h-4 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="relative">
              <select className="appearance-none pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded text-sm text-gray-600 focus:outline-none">
                <option>Newest</option>
                <option>Oldest</option>
              </select>
              <div className="absolute right-3 top-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 9l-7 7-7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Notifications List */}
          <div className="space-y-0 ml-10 mb-12">
            {notifications.map((notif) => (
              <div key={notif.id} className="group py-6 border-b border-gray-100 last:border-0">
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    <svg className="w-5 h-5 text-[#800000]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <div className="flex-grow">
                    <div className="flex justify-between items-start">
                      <h3 style={serifFont} className="text-[16px] font-bold text-[#800000] leading-tight">
                        {notif.title}
                      </h3>
                      <span className="text-[10px] font-bold text-[#800000] uppercase tracking-tighter">
                        {notif.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{notif.time}</p>
                    
                    <div className="flex gap-2 mt-4">
                      <button className="px-3 py-1 border border-gray-300 rounded text-[11px] font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                        Mark as Read
                      </button>
                      <button className="px-3 py-1 bg-[#800000] text-white rounded text-[11px] font-bold hover:bg-[#600000] transition-colors">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination - Centered via flex justify-center */}
          <div className="flex justify-center items-center gap-6 pt-8 border-t border-gray-100 text-sm font-sans">
            <button className="text-gray-400 hover:text-[#800000] transition-colors flex items-center gap-2">
              <span className="text-xl">‹</span> Previous
            </button>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center rounded-md text-gray-600 hover:bg-gray-50">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md bg-[#800000] text-white font-bold shadow-md">2</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md text-gray-600 hover:bg-gray-50">3</button>
            </div>
            <button className="text-gray-600 hover:text-[#800000] transition-colors flex items-center gap-2">
              Next <span className="text-xl">›</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}