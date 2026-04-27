import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, DollarSign, Calendar, ClipboardList, Box, Menu, X, LogOut, Bell, User as UserIcon, Search, Info, Gift } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { logout, fetchNotifications, markNotificationAsRead } from '../../lib/api';
import { cn } from '../../lib/utils';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { profile } = useAuth();
  
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadNotifications() {
      try {
        const data = await fetchNotifications();
        setNotifications(data);
      } catch (e) {
        console.error("Failed to load notifications", e);
      }
    }
    if (profile) loadNotifications();
  }, [profile]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: 1 } : n));
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Members', href: '/members', icon: Users },
    { name: 'Events', href: '/events', icon: Calendar },
    { name: 'Attendance', href: '/attendance', icon: ClipboardList },
    { name: 'Finances & Donations', href: '/finances', icon: DollarSign },
    { name: 'Assets & Inventory', href: '/assets', icon: Box },
  ];

  return (
    <div className="h-screen flex overflow-hidden bg-slate-50 text-slate-800 font-sans">
      {/* Mobile sidebar */}
      <div className={cn("fixed inset-0 flex z-40 md:hidden", sidebarOpen ? "visible" : "invisible")}>
        <div className={cn("fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity", sidebarOpen ? "opacity-100" : "opacity-0")} onClick={() => setSidebarOpen(false)}></div>
        <div className={cn("relative flex-1 flex flex-col max-w-xs w-full bg-white transition ease-in-out duration-300 transform", sidebarOpen ? "translate-x-0" : "-translate-x-full")}>
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white" onClick={() => setSidebarOpen(false)}>
              <span className="sr-only">Close sidebar</span>
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4 font-bold text-xl text-blue-800">
              CMS Portal
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {navigation.map((item) => (
                <Link key={item.name} to={item.href} className={cn("group flex items-center px-2 py-2 text-base font-medium rounded-md", location.pathname === item.href ? "bg-blue-100 text-blue-900" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900")}>
                  <item.icon className={cn("mr-4 flex-shrink-0 h-6 w-6", location.pathname === item.href ? "text-blue-600" : "text-gray-400 group-hover:text-gray-500")} />
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 bg-slate-900 text-white shrink-0">
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col overflow-y-auto">
              <div className="p-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center">
                  <span className="text-white font-bold">C</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-white">CMSAdmin</span>
              </div>
              <nav className="flex-1 px-4 space-y-1">
                {navigation.map((item) => (
                  <Link key={item.name} to={item.href} className={cn("flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors", location.pathname === item.href ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")}>
                    <item.icon className={cn("w-5 h-5", location.pathname === item.href ? "opacity-80" : "")} />
                    {item.name}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex-shrink-0 flex border-t border-slate-800 p-4">
              <div className="flex-shrink-0 w-full group block">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xs font-semibold uppercase text-white">
                    {profile?.firstName?.[0]}{profile?.lastName?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{profile?.firstName} {profile?.lastName}</p>
                    <p className="text-xs text-slate-500 uppercase">{profile?.role}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 flex justify-between bg-white border-b border-gray-200 shadow-sm h-16 items-center">
          <button type="button" className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500" onClick={() => setSidebarOpen(true)}>
            <span className="sr-only">Open sidebar</span>
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex pr-4 space-x-2">
             <button onClick={logout} className="p-2 text-gray-400 hover:text-gray-500">
               <LogOut className="h-6 w-6" />
             </button>
          </div>
        </div>
        <header className="hidden md:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between">
          <div className="relative w-96">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-5 w-5" />
            </span>
            <input type="text" className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Search members, financial records, or events..." />
          </div>
          <div className="flex items-center gap-4">
            <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg shadow-sm hover:bg-indigo-700 transition">Quick Record Attendance</button>
            <div className="relative" ref={dropdownRef}>
              <button 
                className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-full hover:bg-slate-100"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden z-50">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800 text-sm">Notifications</h3>
                    <span className="text-xs font-bold bg-indigo-100 text-indigo-700 py-0.5 px-2 rounded-full">
                      {unreadCount} New
                    </span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={cn(
                              "p-4 hover:bg-slate-50 transition-colors flex gap-3",
                              !notif.isRead ? "bg-indigo-50/30" : ""
                            )}
                          >
                            <div className={cn(
                              "mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                              notif.type === 'event' ? "bg-indigo-100 text-indigo-600" :
                              notif.type === 'birthday' ? "bg-pink-100 text-pink-600" :
                              "bg-amber-100 text-amber-600"
                            )}>
                              {notif.type === 'event' ? <Calendar className="w-4 h-4" /> :
                               notif.type === 'birthday' ? <Gift className="w-4 h-4" /> :
                               <Info className="w-4 h-4" />}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-sm font-bold text-slate-800 mb-0.5">{notif.title}</h4>
                              <p className="text-xs text-slate-500 leading-snug">{notif.message}</p>
                              {!notif.isRead && (
                                <button 
                                  onClick={() => handleMarkAsRead(notif.id)}
                                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase mt-2 tracking-wider"
                                >
                                  Mark as Read
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-slate-500 text-sm font-medium">
                        No notifications.
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-100 text-center">
                    <button className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-wider">
                      View All
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-full hover:bg-slate-100">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>
        
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
          <div className="p-8 pb-12 w-full max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
