"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Users, Plus, Edit2, Trash2, Phone, Mail, ShieldCheck, Search, UserCircle } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";

export default function StaffPage() {
  const [staffList, setStaffList] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ staff_name: "", email: "", password: "", phone: "", description: "", staff_role: "GUIDE", is_active: true });

  const fetchStaff = async () => {
    try { const token = localStorage.getItem("token"); const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff`, { headers: { Authorization: `Bearer ${token}` } }); setStaffList(res.data); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetchStaff(); }, []);
  useEffect(() => { const q = search.toLowerCase(); setFiltered(staffList.filter((s: any) => s.staff_name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || s.staff_role?.toLowerCase().includes(q))); }, [search, staffList]);

  const openModal = (staff: any = null) => {
    if (staff) { setEditingId(staff.staff_id); setFormData({ staff_name: staff.staff_name, email: staff.email, password: "", phone: staff.phone || "", description: staff.description || "", staff_role: staff.staff_role, is_active: staff.is_active }); }
    else { setEditingId(null); setFormData({ staff_name: "", email: "", password: "", phone: "", description: "", staff_role: "GUIDE", is_active: true }); }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token"); const h = { Authorization: `Bearer ${token}` };
      const payload: any = { ...formData }; if (editingId && !payload.password) delete payload.password;
      if (editingId) await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/staff/${editingId}`, payload, { headers: h });
      else await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/staff`, payload, { headers: h });
      setIsModalOpen(false); fetchStaff();
    } catch (e: any) { alert(e?.response?.data?.message || "Error saving staff."); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this staff member?")) return;
    try { const token = localStorage.getItem("token"); await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/staff/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchStaff(); }
    catch { alert("Error deleting staff."); }
  };

  const roleBadge = (role: string) => {
    const map: Record<string, "accent" | "info" | "warning" | "success"> = { ADMIN: "accent", GUIDE: "info", CONVENER: "warning", EXPERT: "success" };
    return map[role] || "neutral" as any;
  };

  const columns = [
    { key: "staff_name", header: "Name", render: (s: any) => (
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-bg-tertiary flex items-center justify-center text-accent shadow-sm border border-border-secondary">
          <UserCircle className="w-5 h-5" />
        </div>
        <div>
          <p className="font-bold text-text-primary text-sm">{s.staff_name}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-text-muted mt-0.5">
            <Mail className="w-3 h-3" /> {s.email}
          </div>
        </div>
      </div>
    )},
    { key: "staff_role", header: "Role", render: (s: any) => <Badge variant={roleBadge(s.staff_role)}>{s.staff_role}</Badge> },
    { key: "phone", header: "Contact", render: (s: any) => <span className="text-text-secondary text-sm flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-text-muted" />{s.phone || "N/A"}</span> },
    { key: "is_active", header: "Status", render: (s: any) => <Badge variant={s.is_active ? "success" : "danger"} dot>{s.is_active ? "Active" : "Inactive"}</Badge> },
    { key: "actions", header: "", className: "text-right", render: (s: any) => (
      <div className="flex items-center justify-end gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); openModal(s); }} className="text-info hover:text-info hover:bg-info/10 p-2"><Edit2 className="w-4 h-4" /></Button>
        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete(s.staff_id); }} className="text-danger hover:text-danger hover:bg-danger/10 p-2"><Trash2 className="w-4 h-4" /></Button>
      </div>
    )}
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader title="Staff Directory" subtitle="Manage university staff, guides, conveners, and experts." icon={<Users className="w-5 h-5" />} className="!mb-0" />
        <Button onClick={() => openModal()} className="shrink-0"><Plus className="w-4 h-4 mr-2" /> Add Staff</Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input type="text" placeholder="Search by name, email, or role..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
      </div>

      <DataTable columns={columns} data={filtered} keyField="staff_id" loading={loading} emptyMessage="No staff members found." />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Staff Member" : "Add New Staff"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" value={formData.staff_name} onChange={e => setFormData({...formData, staff_name: e.target.value})} required icon={<Users />} />
          <Input label="Email Address" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required icon={<Mail />} />
          <Input label={editingId ? "Password (leave blank to keep current)" : "Password"} type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required={!editingId} icon={<ShieldCheck />} />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Role" value={formData.staff_role} onChange={e => setFormData({...formData, staff_role: e.target.value})} options={[
              { value: "GUIDE", label: "Guide" },
              { value: "CONVENER", label: "Convener" },
              { value: "EXPERT", label: "Expert" },
              { value: "ADMIN", label: "Admin" }
            ]} />
            <Input label="Phone (Optional)" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '')})} maxLength={10} icon={<Phone />} />
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <input type="checkbox" id="isActive" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="w-4 h-4 rounded text-accent focus:ring-accent border-border-primary bg-bg-input" />
            <label htmlFor="isActive" className="text-sm font-medium text-text-primary">Active Account</label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border-secondary">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Staff Member</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}