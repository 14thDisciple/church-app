import React, { useEffect, useState } from 'react';
import { fetchEvents, createEvent } from '../lib/api';
import { Plus, X, Calendar, MapPin, Clock } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

export default function Events() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().substring(0, 16), // YYYY-MM-DDThh:mm
    type: 'service',
    description: ''
  });

  const { profile } = useAuth();
  const isAdminOrStaff = profile?.role === 'Admin' || profile?.role === 'Staff';

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await fetchEvents();
      setEvents(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) loadEvents();
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await createEvent(formData);
      await loadEvents();
      setIsModalOpen(false);
      setFormData({
        title: '',
        date: new Date().toISOString().substring(0, 16),
        type: 'service',
        description: ''
      });
    } catch (e) {
      console.error(e);
      alert('Failed to save event');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Events Management</h1>
          <p className="text-sm text-slate-500 mt-1">Schedule and organize church events and services.</p>
        </div>
        {isAdminOrStaff && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition"
          >
            <Plus className="w-5 h-5 mr-2 -ml-1" />
            Create Event
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-8 text-center text-slate-500 text-sm font-medium border border-slate-200 rounded-xl bg-white shadow-sm">
            Loading events...
          </div>
        ) : events.length > 0 ? (
          events.map(event => (
            <div key={event.id} className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden hover:border-indigo-300 transition-colors">
              <div className="p-5 border-b border-slate-100 relative">
                <span className={`absolute top-4 right-4 text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                  event.type === 'service' ? 'bg-indigo-100 text-indigo-700' :
                  event.type === 'meeting' ? 'bg-amber-100 text-amber-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {event.type}
                </span>
                <h3 className="font-bold text-lg text-slate-900 pr-16">{event.title}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-3 font-medium">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  {formatDate(event.date)}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1 font-medium">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div className="p-5 flex-1">
                <p className="text-sm text-slate-600">{event.description}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full p-8 text-center text-slate-500 text-sm font-medium border border-slate-200 rounded-xl bg-white shadow-sm">
            No upcoming events found.
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 tracking-tight">Create New Event</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Event Title</label>
                <input 
                  type="text" 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  required
                  placeholder="E.g. Youth Group Meetup"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Date & Time</label>
                <input 
                  type="datetime-local" 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Event Type</label>
                <select 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                  required
                >
                  <option value="service">Service</option>
                  <option value="meeting">Meeting</option>
                  <option value="special">Special Event</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Description</label>
                <textarea 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none h-24"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  required
                  placeholder="Provide some details about the event..."
                />
              </div>

              <div className="pt-2 flex justify-end gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitLoading}
                  className="px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {submitLoading ? 'Saving...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
