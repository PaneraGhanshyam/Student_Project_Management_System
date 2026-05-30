"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Spinner from "../../../components/ui/Spinner";
import DataTable from "../../../components/ui/DataTable";
import { Github, ChevronRight } from "lucide-react";

export default function ExpertProjectGroups() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
        const myId = pRes.data.staff_id;
        const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups`, h);
        setGroups((gRes.data || []).filter((g: any) => g.expert_staff_id === myId));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Assigned Project Groups" subtitle="Groups assigned to you for technical evaluation." />
      <Card className="p-6">
        <DataTable
          columns={[
            { key: "name", header: "Group", render: (g: any) => <span className="font-bold text-text-primary">{g.project_group_name}</span> },
            { key: "title", header: "Project", render: (g: any) => <span className="text-text-secondary">{g.project_title}</span> },
            { key: "status", header: "Status", render: (g: any) => <Badge variant={g.project_status === "COMPLETED" ? "success" : "info"}>{g.project_status}</Badge> },
            { key: "github", header: "GitHub", render: (g: any) => g.github_repo_url ? <a href={g.github_repo_url} target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-xs"><Github className="w-3 h-3" /> View</a> : <Badge variant="danger">No</Badge> },
            { key: "actions", header: "", render: (g: any) => (
              <button onClick={() => router.push(`/expert/project-groups/${g.project_group_id}`)} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-sm font-medium">
                Detail <ChevronRight className="w-4 h-4" />
              </button>
            )}
          ]}
          data={groups}
          keyField="project_group_id"
          emptyMessage="No groups assigned to you."
        />
      </Card>
    </div>
  );
}
