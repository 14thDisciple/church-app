import React, { useEffect, useState } from 'react';
import { fetchMembers, createMember } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, X } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function Members() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'Member',
    gender: 'Male',
    occupation: '',
    educationalBackground: '',
    joinedAt: new Date().toISOString().split('T')[0]
  });

  const { profile } = useAuth();
  const isAdminOrStaff = profile?.role === 'Admin' || profile?.role === 'Staff';

  const loadMembers = async () => {
    try {
      setLoading(true);
      const data = await fetchMembers();
      setMembers(data);
    } catch (error) {
      console.error('Failed to load members', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminOrStaff) {
      loadMembers();
    } else if (profile) {
      // Member sees only themselves
      setMembers([{ id: 'me', ...profile }]);
      setLoading(false);
    }
  }, [profile, isAdminOrStaff]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await createMember(formData);
      await loadMembers();
      setIsModalOpen(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        role: 'Member',
        gender: 'Male',
        occupation: '',
        educationalBackground: '',
        joinedAt: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      console.error(error);
      alert('Failed to save member');
    } finally {
      setSubmitLoading(false);
    }
  };

  const filteredMembers = members.filter(m => 
    m.firstName?.toLowerCase().includes(search.toLowerCase()) || 
    m.lastName?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Member Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Manage congregation members and roles.</p>
        </div>
        {isAdminOrStaff && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center px-4 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">
            <Plus className="-ml-1 mr-2 w-5 h-5" />
            Add Member
          </button>
        )}
      </div>

      {isAdminOrStaff && (
        <div className="max-w-md w-full relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none shadow-sm"
            placeholder="Search members..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm font-medium">Loading members...</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredMembers.map((member) => (
              <li key={member.id} className="hover:bg-slate-50 transition-colors">
                <div className="px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 font-bold">
                      {member.firstName?.[0]}{member.lastName?.[0]}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {member.firstName} {member.lastName}
                      </div>
                      <div className="text-sm text-slate-500 font-medium">
                        <span className="truncate">{member.email}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="px-2.5 py-0.5 inline-flex text-[10px] font-bold rounded uppercase bg-emerald-100 text-emerald-800">
                      {member.role}
                    </span>
                    <span className="text-xs text-slate-400 mt-1.5 font-medium">Joined {member.createdAt ? formatDate(member.createdAt) : 'N/A'}</span>
                  </div>
                </div>
              </li>
            ))}
            {filteredMembers.length === 0 && (
              <li className="px-6 py-8 text-center text-slate-500 text-sm font-medium">No members found.</li>
            )}
          </ul>
        )}
      </div>

      {/* Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden my-8">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 sticky top-0 bg-white z-10">
              <h3 className="font-bold text-slate-900 tracking-tight">Add New Member</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">First Name</label>
                  <input 
                    type="text" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Last Name</label>
                  <input 
                    type="text" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Email</label>
                  <input 
                    type="email" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Phone Number</label>
                  <input 
                    type="tel" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Role</label>
                  <select 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    required
                  >
                    <option value="Member">Member</option>
                    <option value="Volunteer">Volunteer</option>
                    <option value="Staff">Staff</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Joining Date</label>
                  <input 
                    type="date" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.joinedAt}
                    onChange={e => setFormData({...formData, joinedAt: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Gender</label>
                  <select 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                    value={formData.gender}
                    onChange={e => setFormData({...formData, gender: e.target.value})}
                 >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Occupation</label>
                  <input 
                    type="text" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.occupation}
                    onChange={e => setFormData({...formData, occupation: e.target.value})}
                    placeholder="e.g. Teacher, Engineer"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Educational Background</label>
                  <input 
                    type="text" 
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    value={formData.educationalBackground}
                    onChange={e => setFormData({...formData, educationalBackground: e.target.value})}
                    placeholder="e.g. B.Sc in Computer Science"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 mt-2 border-t border-slate-100">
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
                  className="px-6 py-2 text-sm font-bold rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {submitLoading ? 'Saving...' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}