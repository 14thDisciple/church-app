import React, { useEffect, useState } from 'react';
import { fetchDashboard } from '../lib/api';
import { Users as UsersIcon, Gift, DollarSign, Calendar as CalendarIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface MetricCardProps {
  title: string;
  value: string;
  subText?: string;
  subTextColor?: string;
}

function MetricCard({ title, value, subText, subTextColor }: MetricCardProps) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      {subText && <p className={`text-xs mt-1 font-medium ${subTextColor || 'text-slate-400'}`}>{subText}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({ members: 0, thisMonthIncome: 0, events: 0 });
  const [birthdays, setBirthdays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);

  // Mock data for charts
  const incomeData = [
    { name: 'Jan', amount: 4000 },
    { name: 'Feb', amount: 3000 },
    { name: 'Mar', amount: 2000 },
    { name: 'Apr', amount: 2780 },
    { name: 'May', amount: 1890 },
    { name: 'Jun', amount: 2390 },
  ];

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const data = await fetchDashboard();
        setStats(data.stats);
        setAttendanceData(data.attendanceData);
        setBirthdays(data.birthdays);
      } catch (error) {
        console.error('Failed to load dashboard data', error);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Membership" value={stats.members.toString()} subText="Active Members" subTextColor="text-green-600" />
        <MetricCard title="Avg. Attendance" value="842" subText="Main Sunday Service" subTextColor="text-slate-400" />
        <MetricCard title="Monthly Giving" value={`$${stats.thisMonthIncome}`} subText="84% of Goal" subTextColor="text-indigo-600" />
        <MetricCard title="Total Expenditure" value="$21,150" subText="Current Month" subTextColor="text-slate-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        {/* Birthdays Card */}
        <div className="col-span-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h4 className="font-bold text-slate-800">Birthdays This Week</h4>
            <span className="px-2 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded uppercase">{birthdays.length} Members</span>
          </div>
          <div className="p-2 flex-1 space-y-2 max-h-80 overflow-y-auto">
            {birthdays.length > 0 ? birthdays.map((b, i) => {
              const colors = ['bg-indigo-50 text-indigo-600', 'bg-emerald-50 text-emerald-600', 'bg-pink-50 text-pink-600', 'bg-amber-50 text-amber-600'];
              const colorClass = colors[i % colors.length];
              return (
                <div key={b.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${colorClass}`}>
                    {b.firstName[0]}{b.lastName?.[0]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">{b.firstName} {b.lastName}</p>
                    <p className="text-xs text-slate-400">{b.email || 'No email'}</p>
                  </div>
                  <div className="text-xs font-bold text-slate-500 uppercase text-right">
                    {b.birthdate}
                  </div>
                </div>
              );
            }) : (
               <div className="p-4 text-sm text-slate-500 text-center">No birthdays this month.</div>
            )}
          </div>
          <div className="p-4 border-t border-slate-100 text-center mt-auto">
            <button className="text-xs text-indigo-600 font-bold hover:text-indigo-800 transition-colors">VIEW FULL CALENDAR</button>
          </div>
        </div>

        {/* Giving Card */}
        <div className="col-span-1 lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h4 className="font-bold text-slate-800">Giving Distribution - Last 30 Days</h4>
            <div className="flex gap-2">
              <button className="text-xs px-3 py-1 bg-slate-100 font-medium rounded-md text-slate-700 hover:bg-slate-200 transition-colors">Offerings</button>
              <button className="text-xs px-3 py-1 bg-white border border-slate-200 font-medium rounded-md text-slate-700 hover:bg-slate-50 transition-colors">Tithes</button>
            </div>
          </div>
          <div className="flex-1 p-6 flex flex-col justify-center h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8', fontWeight: 'bold' }} tickFormatter={(value) => `$${value/1000}k`} dx={-10} />
                <Tooltip cursor={{fill: '#F8FAFC'}} contentStyle={{borderRadius: '8px', border: '1px border #E2E8F0', boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)'}} />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="p-4 bg-slate-50 grid grid-cols-3 border-t border-slate-100">
            <div className="text-center border-r border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Asset Value</p>
              <p className="text-sm font-bold text-slate-800">$420,500</p>
            </div>
            <div className="text-center border-r border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Donation Goal</p>
              <p className="text-sm font-bold text-slate-800">$50,000</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Net Income</p>
              <p className="text-sm font-bold text-emerald-600">+$17,090</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 bg-white rounded-xl border border-slate-200 p-5 flex flex-col">
           <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-sm text-slate-800">Recent Attendance Records</h4>
              <button className="text-xs text-indigo-600 font-semibold hover:text-indigo-800 transition-colors">History</button>
           </div>
           <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                  <th className="pb-2">Service Date</th>
                  <th className="pb-2">Service Type</th>
                  <th className="pb-2">Total</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {attendanceData.map((d, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 text-slate-600 font-medium">{d.name}</td>
                    <td className="py-3 text-slate-600">Sunday Service</td>
                    <td className="py-3 text-slate-900 font-bold">{d.count}</td>
                  </tr>
                ))}
              </tbody>
           </table>
        </div>
        <div className="w-full lg:w-80 bg-slate-900 rounded-xl p-6 text-white shadow-sm flex flex-col">
           <p className="text-xs font-bold text-slate-400 uppercase mb-2">Secure Donation Portal</p>
           <h4 className="text-lg font-bold mb-4">Next Fundraising Milestone</h4>
           <div className="w-full bg-slate-800 rounded-full h-2 mb-2">
              <div className="bg-indigo-500 h-2 rounded-full w-[65%]"></div>
           </div>
           <div className="flex justify-between text-xs font-bold mb-6">
              <span>Building Fund</span>
              <span className="text-indigo-400">65% - $65k / $100k</span>
           </div>
           <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 transition-colors mt-auto rounded-lg font-bold text-xs">GENERATE DONATION LINK</button>
        </div>
      </div>
    </div>
  );
}
