"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { Folder, Plus, Edit2, Trash2, Search, Sparkles } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Spinner from "../../../components/ui/Spinner";

export default function ProjectTypesPage() {
  const [types, setTypes] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ project_type_name: "", description: "", is_active: true });

  const fetchTypes = async () => {
    try { const token = localStorage.getItem("token"); const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-types`, { headers: { Authorization: `Bearer ${token}` } }); setTypes(res.data); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetchTypes(); }, []);
  useEffect(() => { const q = search.toLowerCase(); setFiltered(types.filter((t: any) => t.project_type_name?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))); }, [search, types]);

  const openModal = (type: any = null) => {
    if (type) { setEditingId(type.project_type_id); setFormData({ project_type_name: type.project_type_name, description: type.description || "", is_active: type.is_active }); }
    else { setEditingId(null); setFormData({ project_type_name: "", description: "", is_active: true }); }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token"); const h = { Authorization: `Bearer ${token}` };
      if (editingId) await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-types/${editingId}`, formData, { headers: h });
      else await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-types`, formData, { headers: h });
      setIsModalOpen(false); fetchTypes();
    } catch (e: any) { alert(e?.response?.data?.message || "Error saving project type."); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project type?")) return;
    try { const token = localStorage.getItem("token"); await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/project-types/${id}`, { headers: { Authorization: `Bearer ${token}` } }); fetchTypes(); }
    catch { alert("Error deleting type."); }
  };

  const colors = ["from-indigo-500 to-violet-500", "from-emerald-500 to-teal-500", "from-blue-500 to-cyan-500", "from-amber-500 to-orange-500", "from-pink-500 to-rose-500", "from-purple-500 to-fuchsia-500"];

  return (
    <div className="animate-fade-in">
      <PageHeader title="Project Types" subtitle="Configure and manage project categories" icon={<Folder className="w-5 h-5" />}
        action={<Button icon={<Plus className="w-4 h-4" />} onClick={() => openModal()}>Add Type</Button>} />

      <div className="mb-5 relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input type="text" placeholder="Search project types..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 glass border border-border-primary rounded-xl text-sm text-text-primary placeholder-text-muted focus:ring-2 focus:ring-accent/30 focus:border-accent/50 outline-none transition-all" />
      </div>

      {loading ? <div className="py-16"><Spinner /></div> : filtered.length === 0 ? (
        <div className="text-center py-16 text-text-muted text-sm">No project types found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {filtered.map((type: any, i: number) => (
            <div key={type.project_type_id} className="card-3d">
              <div className="card-3d-inner glass rounded-xl p-5 glow-border group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${colors[i % colors.length]} shadow-lg`}>
                      <Sparkles className="w-4 h-4 text-text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">{type.project_type_name}</h3>
                      <Badge variant={type.is_active ? "success" : "danger"} dot className="mt-1">{type.is_active ? "Active" : "Inactive"}</Badge>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-text-muted mt-3 line-clamp-2">{type.description || "No description."}</p>
                <div className="mt-4 pt-3 border-t border-border-secondary flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openModal(type)} className="p-2 rounded-lg text-text-muted hover:text-accent hover:bg-accent-light transition-all cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleDelete(type.project_type_id)} className="p-2 rounded-lg text-text-muted hover:text-danger hover:bg-danger-light transition-all cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 text-xs text-text-muted">{filtered.length} of {types.length} types</div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Project Type" : "Add New Project Type"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Type Name" required value={formData.project_type_name} onChange={(e) => setFormData({ ...formData, project_type_name: e.target.value })} placeholder="e.g. Major Project" />
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Description</label>
            <textarea rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-bg-input border border-border-input text-text-primary placeholder-text-muted rounded-xl text-sm py-2.5 px-3 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50 transition-all" placeholder="Describe..." />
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
