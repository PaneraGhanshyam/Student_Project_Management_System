"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import { Sparkles, CheckCircle, Clock, BookOpen, User, Hash } from "lucide-react";

export default function PendingApprovals() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<any[]>([]);
  const [approving, setApproving] = useState<number | null>(null);

  const fetchPendingProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups?status=CREATED`, h);
      setProjects(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProjects();
  }, []);

  const handleApprove = async (groupId: number) => {
    if (!confirm("Are you sure you want to approve and become the Guide for this project?")) return;
    setApproving(groupId);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${groupId}/approve`, {}, h);
      await fetchPendingProjects();
    } catch (err: any) {
      alert("Failed to approve project: " + (err.response?.data?.message || err.message));
    } finally {
      setApproving(null);
    }
  };

  if (loading) {
    return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title="Pending Approvals" 
        subtitle="Review and claim newly registered student project proposals." 
      />

      {projects.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">All Caught Up!</h2>
          <p className="text-text-muted">There are zero project proposals waiting for approval.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p, idx) => (
            <Card key={p.project_group_id} className="p-6 flex flex-col h-full border-t-4 border-t-amber-500 hover:-translate-y-1 transition-transform relative group">
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                <Badge variant="warning" className="flex items-center gap-1.5 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                  <Clock className="w-3 h-3" /> Pending Review
                </Badge>
                <div className="text-xs font-semibold text-text-muted bg-bg-surface px-2 py-1 rounded-md border border-border-secondary">
                  GRP-{p.project_group_id}
                </div>
              </div>

              <h3 className="text-xl font-bold text-text-primary mb-1 relative z-10">{p.project_group_name}</h3>
              <p className="text-indigo-400 text-sm mb-4 font-medium flex items-center gap-1.5 relative z-10">
                <BookOpen className="w-4 h-4" /> {p.project_title}
              </p>

              <div className="bg-bg-surface border border-border-secondary rounded-lg p-3 text-sm text-text-secondary leading-relaxed mb-6 flex-grow relative z-10">
                <div className="mb-2">
                  <span className="text-text-muted text-xs uppercase tracking-wider font-bold">Domain:</span>{" "}
                  <span className="text-text-primary font-medium">{p.project_area}</span>
                </div>
                <div className="line-clamp-4 leading-relaxed text-[13px]">
                  {p.project_description || "No description provided."}
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-border-secondary relative z-10">
                <Button 
                  onClick={() => handleApprove(p.project_group_id)}
                  disabled={approving === p.project_group_id}
                  className="w-full