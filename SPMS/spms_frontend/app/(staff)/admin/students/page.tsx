"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { GraduationCap, Plus, Edit2, Trash2, Phone, Mail, Search } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import DataTable from "../../../components/ui/DataTable";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ student_name: "", enrollment_number: "", email: "", password: "", phone: "", description: "", is_active: true });

  const fetchStudents = async () => {
    try { const token = localStorage.getItem("token"); const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students`, { headers: { Authorization: `Bearer ${token}` } }); setStudents(res.data); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetchStudents(); }, []);
  useEffect(() => { const q = search.toLowerCase(); setFiltered(students.filter((s: any) => s.student_name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q))); }, [search, students]);

  const openModal = (student: any = null) => {
    if (student) { setEditingId(student.student_id); setFormData({ student_name: student.student_name, enrollment_number: student.enrollment_number || "", email: student.email, password: "", phone: student.phone || "", description: student.description || "", is_active: student.is_active }); }
    else { setEditingId(null); setFormData({ student_name: "", enrollment_number: "", email: "", password: "", phone: "", description: "", is_active: true }); }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token"); const h = { Authorization: `Bearer ${token}` };
      const payload: any = { ...formData }; if (editingId && !payload.password) delete payload.password;
      if (editingId) await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/students/${editingId}`, payload, { headers: h });
      else await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/students`, payload, { headers: h });
      setIsModalOpen(false); fetchStudents();
    } catch (e: any) { alert(e?.response?.data?.message || "Error saving student."); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this student?")) return;
    try { const token = localStorage.getItem("token"); await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/students/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchStudents(); }
    catch { alert("Error deleting student."); }
  };

  const columns = [
    { key: "student_name", header: "Student", render: (s: any) => (
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-text-primary text-xs font-bold shadow-md shadow-blue-500/20 flex-shrink-0">{s.student_name?.charAt(0).toUpperCase()}</div>
        <div>
          <p className="font-bold text-text-primary">{s.student_name}</p>
          <p className="text-[11px] text-text-muted mt-0.5">Enr No: {s.enrollment_number}</p>
          {s.description && <p className="text-[11px] text-text-muted truncate max-w-[180px]">{s.description}</p>}
        </div>
      </div>
    )},
    { key: "email", header: "Contact", render: (s: any) => (
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 text-text-secondary text-[13px]"><Mail className="w-3 h-3 text-text-muted" />{s.email}</div>
        {s.phone && <div className="flex items-center gap-1.5 text-text-muted text-[11px]"><Phone className="w-3 h-3" />{s.phone}</div>}
      </div>
    )},
    { key: "is_active", header: "Status", render: (s: any) => <Badge variant={s.is_active ? "success" : "danger"} dot>{s.is_active ? "Active" : "Inactive"}</Badge> },
    { key: "actions", header: "", className: "text-right", render: (s: any) => (
      <div className="flex justify-end gap-1">
        <button onClick={() => openModal(s)} className="p-2 rounded-lg text-text-muted hover:text-accent hover:bg-accent-light transition-all cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
        <button onClick={() => handleDelete(s.student_id)} className="p-2 rounded-lg text-text-muted hover:text-danger hover:bg-danger-light transition-all cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
      </div>
    )},
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader title="Student Management" subtitle="Manage student accounts and access control" icon={<GraduationCap className="w-5 h-5" />}
        action={<Button icon={<Plus className="w-4 h-4" />} onClick={() => openModal()}>Add Student</Button>} />

      <div className="mb-4 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input type="text" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
      </div>

      <DataTable columns={columns} data={filtered} keyField="student_id" loading={loading} emptyMessage="No students found."
        footer={`Showing ${filtered.length} of ${students.length} students`} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Student" : "Add New Student"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><Input label="Student Name" required value={formData.student_name} onChange={(e) => setFormData({ ...formData, student_name: e.target.value })} placeholder="Jane Smith" /></div>
            <div className="col-span-2"><Input label="Enrollment Number" required value={formData.enrollment_number} onChange={(e) => setFormData({ ...formData, enrollment_number: e.target.value })} placeholder="e.g. 210280116000" /></div>
            <Input label="Email" required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="jane@student.edu" />
            <Input label="Mobile" type="tel" minLength={10} maxLength={10} pattern="\d{10}" title="Must be exactly 10 digits" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })} placeholder="9876543210" />
            <div className="col-span-2"><Input label={editingId ? "Password (blank = unchanged)" : "Password"} required={!editingId} type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} placeholder="••••••••" /></div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
              <textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-bg-input border border-border-input text-text-primary placeholder-text-muted rounded-xl text-sm py-2.5 px-3 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all" placeholder="e.g. 3rd year B.Tech CS" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="h-4 w-4 rounded" />
            <label className="text-sm text-text-secondary">Active</label>
          </div>
          <div className="pt-4 border-t border-border-secondary flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? "Save" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
