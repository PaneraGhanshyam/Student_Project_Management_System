"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import Modal from "../../../components/ui/Modal";
import { ShieldAlert, PlusCircle, ArrowRight, MessageSquare } from "lucide-react";

export default function ExpertModRequests() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ groupId: "", title: "", type: "CODE", description: "" });
  const [raising, setRaising] = useState(false);

  const fetchAll = async () => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
      const myId = pRes.data.staff_id;
      const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
      const myGroups = (gRes.data || []).filter((g: any) => g.expert_staff_id === myId);
      setGroups(myGroups);

      let all: any[] = [];
      for (const g of myGroups) {
        try {
          const rRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/modification-requests`, h);
          all = [...all, ...(rRes.data || [])];
        } catch (e) {}
      }
      setRequests(all.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleRaise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.groupId || !formData.title || !formData.description) return alert("All fields are required.");
    setRaising(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${formData.groupId}/modification-requests`, {
        requestTitle: formData.title, requestDescription: formData.description, requestType: formData.type
      }, h);
      setIsModalOpen(false);
      setFormData({ groupId: "", title: "", type: "CODE", description: "" });
      setLoading(true); await fetchAll();
    } catch (err: any) { alert("Failed: " + (err.response?.data?.message || err.message)); }
    finally { setRaising(false); }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  const getStatusColor = (s: string) => {
    if (s === "CLOSED") return "success";
    if (s === "OPEN" || s === "REOPENED") return "danger";
    if (s === "UNDER_REVIEW") return "info";
    return "warning";
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-6">
        <PageHeader title="Modification Requests" subtitle="Raise and review technical modification requests for your assigned groups." />
        <Button onClick={() => setIsModalOpen(true)} className="mb-2"><PlusCircle className="w-4 h-4 mr-2" /> Raise Request</Button>
      </div>

      {requests.length === 0 ? (
        <Card className="p-10 text-center"><p className="text-text-muted">No modification requests yet.</p></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {requests.map((r: any) => {
            const grp = groups.find((g: any) => g.project_group_id === r.project_group_id);
            return (
              <Card key={r.project_modification_request_id} className="p-6 border-t-4 border-t-indigo-500 flex flex-col">
                <div className="flex justify-between items-start mb-3"><Badge variant={getStatusColor(r.status)}>{r.status}</Badge><span className="text-xs text-text-muted">{grp?.project_group_name || `GRP-${r.project_group_id}`}</span></div>
                <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-indigo-400" />{r.request_title}</h3>
                <p className="text-text-secondary text-sm mb-4 line-clamp-2">{r.request_description}</p>
                <div className="mt-auto border-t border-border-primary pt-3 flex justify-between items-center">
                  <span className="text-xs text-text-muted">{r.request_type}</span>
                  <Button variant="primary" size="sm" onClick={() => router.push(`/expert/modification-requests/${r.project_modification_request_id}`)} className="gap-1 group/btn">
                    Thread <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Raise Modification Request">
        <form onSubmit={handleRaise} className="space-y-4">
          <Select label="Target Group *" value={formData.groupId} onChange={(e) => setFormData({...formData, groupId: e.target.value})} options={[{ value: "", label: "— Choose —" }, ...groups.map(g => ({ value: String(g.project_group_id), label: g.project_group_name }))]} />
          <Input label="Title *" placeholder="e.g. Fix API error handling" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
          <Select label="Type *" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} options={[{ value: "CODE", label: "Code" }, { value: "DESIGN", label: "Design" }, { value: "DOCUMENT", label: "Document" }]} />
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1">Description *</label>
            <textarea className="w-full bg-bg-input text-text-primary text-sm border border-border-primary rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[120px]" placeholder="Describe the issue..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border-secondary">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={raising}>{raising ? "Raising..." : "Send"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
