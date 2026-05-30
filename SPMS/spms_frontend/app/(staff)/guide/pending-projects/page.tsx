"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { CheckCircle, Clock, BookOpen, User, Hash, Users, XCircle, Check, Mail } from "lucide-react";

interface ProjectSummary {
  project_group_id: number;
  project_group_name: string;
  project_title?: string;
  project_area?: string;
  project_description?: string;
}

interface ProjectMember {
  student_id: number;
  student_name?: string;
  email?: string;
  enrollment_number?: string | null;
  is_group_leader?: boolean | number;
}

interface ProjectDetails extends ProjectSummary {
  members?: ProjectMember[];
}

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    return typeof message === "string" ? message : error.message;
  }
  return error instanceof Error ? error.message : "Unknown error";
};

const isLeader = (member: ProjectMember) => member.is_group_leader === true || member.is_group_leader === 1;

export default function PendingApprovals() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [approving, setApproving] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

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

  const openReviewModal = async (project: ProjectSummary) => {
    setSelectedProject(null);
    setLoadingDetails(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${project.project_group_id}`, h);
      setSelectedProject(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load full project details.");
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleApprove = async (groupId: number) => {
    if (!confirm("Are you sure you want to approve and become the Guide for this project?")) return;
    setApproving(groupId);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${groupId}/approve`, {}, h);
      setSelectedProject(null);
      await fetchPendingProjects();
    } catch (err) {
      alert("Failed to approve project: " + getErrorMessage(err));
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (groupId: number) => {
    if (!confirm("Are you sure you want to reject this project proposal? Students will be notified.")) return;
    setRejecting(groupId);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${groupId}/reject`, {}, h);
      setSelectedProject(null);
      await fetchPendingProjects();
    } catch (err) {
      alert("Failed to reject project: " + getErrorMessage(err));
    } finally {
      setRejecting(null);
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
          {projects.map((p) => (
            <Card key={p.project_group_id} className="p-6 flex flex-col h-full border-t-4 border-t-amber-500 hover:-translate-y-1 transition-transform relative group">
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                <Badge variant="warning" className="flex items-center gap-1.5 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                  <Clock className="w-3 h-3" /> Pending Review
                </Badge>
                <div className="text-xs font-semibold text-text-muted bg-bg-surface px-2 py-1 rounded-md border border-border-primary">
                  GRP-{p.project_group_id}
                </div>
              </div>

              <h3 className="text-xl font-bold text-text-primary mb-1 relative z-10">{p.project_group_name}</h3>
              <p className="text-indigo-600 text-sm mb-4 font-medium flex items-center gap-1.5 relative z-10">
                <BookOpen className="w-4 h-4" /> {p.project_title || "Untitled project"}
              </p>

              <div className="bg-bg-surface border border-border-primary rounded-lg p-3 text-sm text-text-secondary leading-relaxed mb-6 flex-grow relative z-10">
                <div className="mb-2">
                  <span className="text-text-muted text-xs uppercase tracking-wider font-bold">Domain:</span>{" "}
                  <span className="text-text-primary font-medium">{p.project_area || "Not specified"}</span>
                </div>
                <div className="line-clamp-4 leading-relaxed text-[13px]">
                  {p.project_description || "No description provided."}
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-border-primary relative z-10">
                <Button 
                  onClick={() => openReviewModal(p)}
                  disabled={loadingDetails}
                  variant="secondary"
                  className="w-full"
                >
                  Review Proposal
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <Modal 
        isOpen={!!selectedProject} 
        onClose={() => setSelectedProject(null)} 
        title="Review Project Proposal"
        maxWidth="max-w-2xl"
      >
        {selectedProject && (
          <div className="space-y-6 max-h-[calc(100vh-12rem)] overflow-y-auto pr-1">
            <div>
              <h3 className="text-xl font-bold text-text-primary mb-1">{selectedProject.project_group_name}</h3>
              <p className="text-accent font-medium text-sm flex items-center gap-1.5 mb-4">
                <BookOpen className="w-4 h-4" /> {selectedProject.project_title || "Untitled project"}
              </p>
              <div className="bg-bg-input rounded-lg p-3 text-sm text-text-secondary border border-border-input">
                <span className="font-bold uppercase tracking-wider text-xs text-text-muted">Domain:</span>{" "}
                <span className="font-medium text-text-primary">{selectedProject.project_area || "Not specified"}</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-text-primary flex items-center gap-2 mb-3 border-b border-border-primary pb-2">
                <Users className="w-4 h-4 text-accent" /> Team Members
              </h4>
              <div className="space-y-2">
                {(selectedProject.members || []).map((m) => {
                  const enrollment = m.enrollment_number?.trim();
                  const secondaryText = enrollment
                    ? `Enrollment: ${enrollment}`
                    : m.email
                      ? m.email
                      : `Student ID: ${m.student_id}`;
                  const SecondaryIcon = enrollment ? Hash : m.email ? Mail : Hash;

                  return (
                    <div key={m.student_id} className="flex items-center gap-3 bg-bg-surface p-3 rounded-lg border border-border-secondary">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-500/20 flex-shrink-0">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate">
                          {m.student_name || "Unnamed Student"}
                        </p>
                        <p className="text-xs text-text-muted flex items-center gap-1.5 min-w-0">
                          <SecondaryIcon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{secondaryText}</span>
                        </p>
                      </div>
                      <Badge variant={isLeader(m) ? "accent" : "neutral"} className="text-[10px] py-0 flex-shrink-0">
                        {isLeader(m) ? "Leader" : "Member"}
                      </Badge>
                    </div>
                  );
                })}
                {(!selectedProject.members || selectedProject.members.length === 0) && (
                  <div className="bg-bg-surface p-4 rounded-lg border border-border-secondary text-sm text-text-muted text-center">
                    No team members found.
                  </div>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-text-primary mb-2">Detailed Proposal</h4>
              <div className="bg-bg-input text-sm text-text-secondary border border-border-primary rounded-lg p-4 leading-relaxed max-h-[300px] overflow-y-auto">
                {selectedProject.project_description || "No description provided by the students."}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-border-primary mt-6">
              <Button 
                variant="danger" 
                onClick={() => handleReject(selectedProject.project_group_id)}
                disabled={rejecting === selectedProject.project_group_id || approving === selectedProject.project_group_id}
                className="w-full bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.2)]"
              >
                {rejecting === selectedProject.project_group_id ? "Rejecting..." : <><XCircle className="w-4 h-4 mr-2" /> Reject Proposal</>}
              </Button>
              <Button 
                onClick={() => handleApprove(selectedProject.project_group_id)}
                disabled={approving === selectedProject.project_group_id || rejecting === selectedProject.project_group_id}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                {approving === selectedProject.project_group_id ? "Approving..." : <><Check className="w-4 h-4 mr-2" /> Approve & Claim</>}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
