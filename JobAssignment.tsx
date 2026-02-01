
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storageService';
import { Invoice, Staff, JobStatus } from '../types';
import { UserCheck, CheckCircle, Clock, Users } from 'lucide-react';

const JobAssignment: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [filter, setFilter] = useState<'pending' | 'complete'>('pending');

  useEffect(() => {
    setInvoices(storage.getInvoices());
    setStaff(storage.getStaff());
  }, []);

  // Filter staff if necessary, but request asked for flexibility, so we show all staff.
  const allStaff = staff;

  const filteredInvoices = filter === 'pending' 
    ? invoices.filter(inv => 
        inv.invoice_photo_status !== JobStatus.COMPLETED || 
        inv.invoice_edit_status !== JobStatus.COMPLETED ||
        (inv.invoice_assistant_photographer && inv.invoice_assistant_photo_status !== JobStatus.COMPLETED)
      )
    : invoices.filter(inv => 
        inv.invoice_photo_status === JobStatus.COMPLETED && 
        inv.invoice_edit_status === JobStatus.COMPLETED &&
        (!inv.invoice_assistant_photographer || inv.invoice_assistant_photo_status === JobStatus.COMPLETED)
      );

  const updateAssignment = (invoiceId: string, role: 'photographer' | 'editor' | 'assistant', staffName: string) => {
    const updated = invoices.map(inv => {
      if (inv.id === invoiceId) {
        if (role === 'photographer') {
          return { 
            ...inv, 
            invoice_photographer: staffName, 
            invoice_photo_status: staffName ? JobStatus.IN_PROGRESS : undefined 
          };
        } else if (role === 'editor') {
          return { 
            ...inv, 
            invoice_editor: staffName, 
            invoice_edit_status: staffName ? JobStatus.IN_PROGRESS : undefined 
          };
        } else {
          // Assistant
          return {
            ...inv,
            invoice_assistant_photographer: staffName,
            invoice_assistant_photo_status: staffName ? JobStatus.IN_PROGRESS : undefined
          }
        }
      }
      return inv;
    });
    setInvoices(updated);
    storage.saveInvoices(updated);
  };

  const markComplete = (invoiceId: string, role: 'photo' | 'edit' | 'assistant') => {
    const updated = invoices.map(inv => {
      if (inv.id === invoiceId) {
        if (role === 'photo') return { ...inv, invoice_photo_status: JobStatus.COMPLETED };
        if (role === 'edit') return { ...inv, invoice_edit_status: JobStatus.COMPLETED };
        if (role === 'assistant') return { ...inv, invoice_assistant_photo_status: JobStatus.COMPLETED };
      }
      return inv;
    });
    setInvoices(updated);
    storage.saveInvoices(updated);
  };

  const StaffSelect = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => (
    <select 
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="input-dark px-2 py-2 rounded-lg text-xs w-36 font-medium"
    >
      <option value="">-- Tiada --</option>
      {allStaff.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
    </select>
  );

  return (
    <div className="p-6 space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-white">Assign Job kepada Staff</h2>
        <p className="text-gray-400">Tugaskan photographer, assistant, dan editor untuk setiap invois</p>
      </header>

      <div className="flex gap-4">
        <button 
          onClick={() => setFilter('pending')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            filter === 'pending' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-[#1a1a2e] text-gray-400'
          }`}
        >
          <Clock className="w-4 h-4" /> Pending Assignment
        </button>
        <button 
          onClick={() => setFilter('complete')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            filter === 'complete' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-[#1a1a2e] text-gray-400'
          }`}
        >
          <CheckCircle className="w-4 h-4" /> Complete
        </button>
      </div>

      <div className="card-dark rounded-2xl overflow-hidden shadow-2xl overflow-x-auto">
        <table className="w-full text-left min-w-[1000px]">
          <thead className="bg-[#1a1a2e] border-b border-[#2a2a4a]">
            <tr>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Invois</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center bg-indigo-500/5">Photographer</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center bg-purple-500/5">Assistant</th>
              <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center bg-blue-500/5">Editor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2a2a4a]">
            {filteredInvoices.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">Tiada projek untuk dipaparkan.</td></tr>
            ) : (
              filteredInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-[#1a1a2e]/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-white font-bold">{inv.invoice_number}</p>
                    <p className="text-xs text-gray-500 font-bold uppercase">{inv.invoice_client}</p>
                    <p className="text-[10px] text-gray-600 mt-1">{inv.invoice_date}</p>
                  </td>
                  
                  {/* Photographer Column */}
                  <td className="px-6 py-4 text-center bg-indigo-500/5 border-x border-[#2a2a4a]/50">
                    <div className="flex flex-col items-center gap-2">
                        <StaffSelect 
                            value={inv.invoice_photographer || ''} 
                            onChange={(val) => updateAssignment(inv.id, 'photographer', val)} 
                        />
                        {inv.invoice_photographer && (
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                inv.invoice_photo_status === JobStatus.COMPLETED ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'
                                }`}>
                                {inv.invoice_photo_status}
                                </span>
                                {inv.invoice_photo_status !== JobStatus.COMPLETED && (
                                <button onClick={() => markComplete(inv.id, 'photo')} className="text-green-400 hover:text-green-300" title="Mark Selesai">
                                    <CheckCircle className="w-4 h-4" />
                                </button>
                                )}
                            </div>
                        )}
                    </div>
                  </td>

                  {/* Assistant Column */}
                  <td className="px-6 py-4 text-center bg-purple-500/5 border-r border-[#2a2a4a]/50">
                     <div className="flex flex-col items-center gap-2">
                        <StaffSelect 
                            value={inv.invoice_assistant_photographer || ''} 
                            onChange={(val) => updateAssignment(inv.id, 'assistant', val)} 
                        />
                         {inv.invoice_assistant_photographer && (
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                inv.invoice_assistant_photo_status === JobStatus.COMPLETED ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'
                                }`}>
                                {inv.invoice_assistant_photo_status}
                                </span>
                                {inv.invoice_assistant_photo_status !== JobStatus.COMPLETED && (
                                <button onClick={() => markComplete(inv.id, 'assistant')} className="text-green-400 hover:text-green-300" title="Mark Selesai">
                                    <CheckCircle className="w-4 h-4" />
                                </button>
                                )}
                            </div>
                        )}
                     </div>
                  </td>

                  {/* Editor Column */}
                  <td className="px-6 py-4 text-center bg-blue-500/5">
                     <div className="flex flex-col items-center gap-2">
                        <StaffSelect 
                            value={inv.invoice_editor || ''} 
                            onChange={(val) => updateAssignment(inv.id, 'editor', val)} 
                        />
                         {inv.invoice_editor && (
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                inv.invoice_edit_status === JobStatus.COMPLETED ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'
                                }`}>
                                {inv.invoice_edit_status}
                                </span>
                                {inv.invoice_edit_status !== JobStatus.COMPLETED && (
                                <button onClick={() => markComplete(inv.id, 'edit')} className="text-green-400 hover:text-green-300" title="Mark Selesai">
                                    <CheckCircle className="w-4 h-4" />
                                </button>
                                )}
                            </div>
                        )}
                     </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default JobAssignment;
