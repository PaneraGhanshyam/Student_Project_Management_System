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
import { FileText, PlusCircle, Send } from "lucide-react";

export default function ExpertEvaluations() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ groupId: "", implementationScore: "", codeQualityScore: "", documentationScore: "", presentationScore: "", evaluationRemarks: "", strengths: "", improvements: "" });
  const [creating, setCreating] = useState(false);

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
          const eRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/evaluations`, h);
          (eRes.data || []).forEach((e: any) => all.push({ ...e, groupName: g.project_group_name }));
        } catch (e) {}
      }
      setEvaluations(all.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.groupId) return alert("Select a group.");
    setCreating(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${formData.groupId}/evaluations`, {
        implementationScore: parseFloat(formData.implementationScore) || 0,
        codeQualityScore: parseFloat(formData.codeQualityScore) || 0,
        documentationScore: parseFloat(formData.documentationScore) || 0,
        presentationScore: parseFloat(formData.presentationScore) || 0,
        evaluationRemarks: formData.evaluationRemarks,
        strengths: formData.strengths,
        improvements: formData.improvements,
      }, h);
      setIsModalOpen(false);
      setFormData({ groupId: "", implementationScore: "", codeQualityScore: "", documentationScore: "", presentationScore: "", evaluationRemarks: "", strengths: "", improvements: "" });
      setLoading(true); await fetchAll();
    } catch (err: any) { alert("Failed: " + (err.response?.data?.message || err.message)); }
    finally { setCreating(false); }
  };

  const handleSubmit = async (evalId: number) => {
    if (!confirm("Submit this evaluation? It cannot be edited after submission.")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/evaluations/${evalId}/submit`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setLoading(true); await fetchAll();
    } catch (err: any) { alert("Failed: " + (err.response?.data?.message || err.message)); }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  const getGradeColor = (g: string) => { if (g === "A+" || g === "A") return "success"; if (g === "B+" || g === "B") return "info"; if (g === "C") return "warning"; return "danger"; };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-6">
        <PageHeader title="Project Evaluations" subtitle="Score and grade student project groups across multiple evaluation rounds." />
        <Button onClick={() => setIsModalOpen(true)} className="mb-2"><PlusCircle className="w-4 h-4 mr-2" /> New Evaluation</Button>
      </div>

      {evaluations.length === 0 ? (
        <Card className="p-10 text-center"><FileText className="w-12 h-12 text-text-muted mx-auto mb-4" /><p className="text-text-muted">No evaluations created yet.</p></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {evaluations.map((ev: any) => (
            <Card key={ev.evaluation_id} className="p-6 border-t-4 border-t-indigo-500">
              <div className="flex justify-between items-start mb-3">
                <Badge variant={ev.evaluation_status === "ACCEPTED" ? "success" : ev.evaluation_status === "SUBMITTED" ? "info" : "warning"}>{ev.evaluation_status}</Badge>
                <span className="text-xs text-text-muted">{ev.groupName}</span>
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-1">Round {ev.evaluation_round} {ev.is_re_evaluation && <span className="text-xs text-amber-400 ml-2">(Re-evaluation)</span>}</h3>
              <p className="text-text-muted text-xs mb-4">{new Date(ev.evaluation_date).toLocaleDateString()}</p>
              
              <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                <div className="bg-bg-surface p-2 rounded text-center"><span className="text-text-muted block text-xs">Implementation</span><span className="text-text-primary font-bold">{ev.implementation_score}/25</span></div>
                <div className="bg-bg-surface p-2 rounded text-center"><span className="text-text-muted block text-xs">Code Quality</span><span className="text-text-primary font-bold">{ev.code_quality_score}/25</span></div>
                <div className="bg-bg-surface p-2 rounded text-center"><span className="text-text-muted block text-xs">Documentation</span><span className="text-text-primary font-bold">{ev.documentation_score}/25</span></div>
                <div className="bg-bg-surface p-2 rounded text-center"><span className="text-text-muted block text-xs">Presentation</span><span className="text-text-primary font-bold">{ev.presentation_score}/25</span></div>
              </div>

              <div className="flex justify-between items-center border-t border-border-primary pt-3">
                <div>
                  <span className="text-3xl font-black text-emerald-400">{ev.total_score}</span><span className="text-text-muted text-sm">/100</span>
                  {ev.grade && <Badge variant={getGradeColor(ev.grade)} className="ml-3">{ev.grade}</Badge>}
                </div>
                {ev.evaluation_status === "DRAFT" && (
                  <Button size="sm" onClick={() => handleSubmit(ev.evaluation_id)} className="bg-indigo-600 hover:bg-indigo-500 gap-1"><Send className="w-3 h-3" /> Submit</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Evaluation">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select label="Project Group *" value={formData.groupId} onChange={(e) => setFormData({...formData, groupId: e.target.value})} options={[{ value: "", label: "— Choose —" }, ...groups.map(g => ({ value: String(g.project_group_id), label: g.project_group_name }))]} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Implementation (0-25)" type="number" min="0" max="25" step="0.5" value={formData.implementationScore} onChange={(e) => setFormData({...formData, implementationScore: e.target.value})} />
            <Input label="Code Quality (0-25)" type="number" min="0" max="25" step="0.5" value={formData.codeQualityScore} onChange={(e) => setFormData({...formData, codeQualityScore: e.target.value})} />
            <Input label="Documentation (0-25)" type="number" min="0" max="25" step="0.5" value={formData.documentationScore} onChange={(e) => setFormData({...formData, documentationScore: e.target.value})} />
            <Input label="Presentation (0-25)" type="number" min="0" max="25" step="0.5" value={formData.presentationScore} onChange={(e) => setFormData({...formData, presentationScore: e.target.value})} />
          </div>
          <div className="space-y-1"><label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">Remarks</label><textarea className="w-full bg-bg-input text-text-primary text-sm border border-border-primary rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 min-h-[80px]" value={formData.evaluationRemarks} onChange={(e) => setFormData({...formData, evaluationRemarks: e.target.value})} /></div>
          <div className="space-y-1"><label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">Strengths</label><textarea className="w-full bg-bg-input text-text-primary text-sm border border-border-primary rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 min-h-[60px]" value={formData.strengths} onChange={(e) => setFormData({...formData, strengths: e.target.value})} /></div>
          <div className="space-y-1"><label className="block text-xs font-semibold uppercase tracking-wider text-text-muted">Improvements</label><textarea className="w-full bg-bg-input text-text-primary text-sm border border-border-primary rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 min-h-[60px]" value={formData.improvements} onChange={(e) => setFormData({...formData, improvements: e.target.value})} /></div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border-secondary">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={creating}>{creating ? "Creating..." : "Create DRAFT"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
