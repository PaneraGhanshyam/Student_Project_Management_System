"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "../../../../components/ui/PageHeader";
import { Card } from "../../../../components/ui/Card";
import Badge from "../../../../components/ui/Badge";
import Spinner from "../../../../components/ui/Spinner";
import Button from "../../../../components/ui/Button";
import { Users, Github, Briefcase, GraduationCap, Crown, UserMinus, ChevronLeft, UserPlus } from "lucide-react";

export default function GuideProjectGroupDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [group, setGroup] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [convenerId, setConvenerId] = useState<number | "">("");
  const [expertId, setExpertId] = useState<number | "">("");
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        
        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}`, h);
        setGroup(gRes.data);
        if (gRes.data.convener_staff_id) setConvenerId(gRes.data.convener_staff_id);
        if (gRes.data.expert_staff_id) setExpertId(gRes.data.expert_staff_id);

        const mRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/members`, h);
        setMembers(mRes.data || []);

        const sRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff`, h);
        setStaffList(sRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAssign = async () => {
    setAssigning(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${id}/assign`, {
        convenerId: convenerId || undefined,
        expertId: expertId || undefined
      }, { headers: { Authorization: `Bearer ${token}` } });
      alert("Evaluators assigned successfully!");
    } catch (err: any) {
      alert("Failed to assign: " + (err.response?.data?.message || err.message));
    } finally {
      setAssigning(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  if (!group) return <div className="text-center mt-20 text-text-primary">Project group not found.</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-2">
        <Button variant="secondary" onClick={() => router.push("/guide/project-groups")} className="pl-3">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <Badge variant={group.project_status === "COMPLETED" ? "success" : group.project_status === "REJECTED" ? "danger" : "info"} className="text-sm">
          {group.project_status}
        </Badge>
      </div>

      <PageHeader 
        title={group.project_group_name} 
        subtitle={group.project_title} 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Details */}
        <div className="md:col-span-2 space-y-6">
          <Card className="p-6 border-t-4 border-t-indigo-500">
            <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-500" /> Project Details
            </h3>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-text-muted font-semibold block mb-1">Domain & Area</span>
                <span className="bg-bg-input px-3 py-1.5 rounded-md text-text-primary border border-border-primary inline-block">
                  {group.project_area}
                </span>
              </div>
              <div>
                <span className="text-text-muted font-semibold block mb-1">Description</span>
                <div className="bg-bg-input p-4 rounded-md text-text-secondary leading-relaxed border border-border-primary">
                  {group.project_description || "No description provided."}
                </div>
              </div>
              {group.github_repo_url && (
                <div>
                  <span className="text-text-muted font-semibold block mb-1">Repository</span>
                  <a href={group.github_repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 transition-colors bg-indigo-50 p-3 rounded-md border border-indigo-200 w-fit">
                    <Github className="w-5 h-5" /> {group.github_repo_url}
                  </a>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" /> Group Members
            </h3>
            
            <div className="space-y-3">
              {members.map(member => (
                <div key={member.project_group_member_id} className="flex items-center justify-between p-4 bg-bg-surface border border-border-primary rounded-lg hover:border-indigo-300 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${member.is_group_leader ? 'bg-amber-100 border-amber-200' : 'bg-indigo-100 border-indigo-200'}`}>
                      {member.is_group_leader ? <Crown className="w-5 h-5 text-amber-500" /> : <GraduationCap className="w-5 h-5 text-indigo-500" />}
                    </div>
                    <div>
                      <p className="text-text-primary font-medium flex items-center gap-2">
                        {member.student?.student_name || `Student ID: ${member.student_id}`}
                        {member.is_group_leader && <Badge variant="warning" className="text-[10px] py-0 px-1.5">Leader</Badge>}
                      </p>
                      <p className="text-text-muted text-xs">{member.student?.email || "No email"}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs text-text-muted uppercase tracking-wider font-bold mb-1">CGPA</p>
                    <p className="text-emerald-500 font-bold">{Number(member.student_cgpa || 0).toFixed(2)}</p>
                  </div>
                </div>
              ))}
              {members.length === 0 && <p className="text-text-muted text-center py-4">No members found.</p>}
            </div>
          </Card>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          {group.project_status !== "REJECTED" && (
            <Card className="p-6 bg-gradient-to-br from-bg-surface to-transparent border border-border-primary">
              <h3 className="text-lg font-bold text-text-primary mb-2">Guide Actions</h3>
              <p className="text-text-muted text-sm mb-6">Access dedicated tools for this project cohort.</p>
              
              <div className="space-y-3">
                <Button variant="secondary" className="w-full justify-start" onClick={() => router.push(`/guide/meetings`)}>
                   Schedule Meeting
                </Button>
                <Button variant="secondary" className="w-full justify-start" onClick={() => router.push(`/guide/modification-requests`)}>
                   Review Modifications
                </Button>
              </div>
            </Card>
          )}
          
          <Card className="p-6 text-center border-border-primary">
             <div className="text-3xl font-bold text-emerald-500 mb-1">{Number(group.average_cpi || 0).toFixed(2)}</div>
             <p className="text-text-muted text-sm uppercase tracking-wider font-bold">Average CGPA</p>
          </Card>
        </div>

      </div>
    </div>
  );
}
