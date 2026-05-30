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
import { ShieldAlert, FileText, CheckCircle, ArrowRight, PlusCircle, MessageSquare } from "lucide-react";

export default function GuideModificationRequests() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);

  // New Request Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    groupId: "",
    title: "",
    type: "ARCHITECTURE",
    description: "",
  });
  const [raising, setRaising] = useState(false);

  const fetchRequests = async (staffId: number) => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      
      const gRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups?guideId=${staffId}`, h);
      const myGroups = gRes.data || [];
      setGroups(myGroups);

      let allRequests: any[] = [];
      for (const g of myGroups) {
        try {
          const rRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${g.project_group_id}/modification-requests`, h);
          allRequests = [...allRequests, ...(rRes.data || [])];
        } catch(e) {}
      }

      setRequests(allRequests.sort((a,b) => new Date(b.created).getTime() - new Date(a.created).getTime()));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, { headers: { Authorization: `Bearer ${token}` } });
        await fetchRequests(pRes.data.staff_id);
      } catch (err) {
        setLoading(false);
      }
    })();
  }, []);

  const handleRaiseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.groupId || !formData.title || !formData.description) return alert("All fields are required.");
    setRaising(true);
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/project-groups/${formData.groupId}/modification-requests`, {
        requestTitle: formData.title,
        requestDescription: formData.description,
        requestType: formData.type
      }, h);
      setIsModalOpen(false);
      setFormData({ groupId: "", title: "", type: "ARCHITECTURE", description: "" });
      
      const pRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, h);
      await fetchRequests(pRes.data.staff_id);
    } catch (err: any) {
      alert("Failed to raise request: " + (err.response?.data?.message || err.message));
    } finally {
      setRaising(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN": return "danger";
      case "IN_PROGRESS": return "warning";
      case "UNDER_REVIEW": return "info";
      case "REOPENED": return "danger";
      case "CLOSED": return "success";
      default: return "neutral";
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-6">
         <PageHeader 
           title="Modification Requests" 
           subtitle="Raise architectural or feature modifications for your assigned student groups." 
         />
         <Button onClick={() => setIsModalOpen(true)} className="mb-2 bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.2)]">
           <PlusCircle className="w-4 h-4 mr-2" /> Raise Modification
         </Button>
      </div>

      {requests.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2 border-border-primary bg-bg-tertiary/30">
          <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8 text-indigo-500" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">No Active Modifications</h2>
          <p className="text-text-muted max-w-md">
            You haven't raised any modification requests for your assigned project groups yet. 
            Click "Raise Modification" to request architectural or feature changes.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests.map((req) => (
            <Card key={req.request_id} className="p-0 overflow-hidden hover:border-indigo-500/30 transition-colors group">
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <Badge variant={getStatusColor(req.status)}>{req.status}</Badge>
                    <Badge variant="neutral" className="bg-bg-tertiary border-border-secondary">{req.request_type}</Badge>
                    <span className="text-xs text-text-muted font-mono bg-bg-tertiary px-2 py-0.5 rounded border border-border-secondary">
                      GRP-{req.project_group_id}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    {req.request_title}
                  </h3>
                  <p className="text-sm text-text-muted line-clamp-2 pr-4">{req.request_description}</p>
                </div>
                
                <div className="flex md:flex-col items-center gap-3 shrink-0">
                  <Button variant="outline" onClick={() => router.push(`/guide/modification-requests/${req.request_id}`)} className="w-full justify-center group-hover:bg-indigo-500/10 group-hover:text-indigo-600 group-hover:border-indigo-500/30">
                    Review Status <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Raise Modification Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Raise Modification Request">
        <form onSubmit={handleRaiseSubmit} className="space-y-4">
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 flex gap-3 text-sm text-orange-400">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <p>Modifications will temporarily halt student project progression until they are resolved and closed by you.</p>
          </div>

          <Select
            label="Select Project Group"
            value={formData.groupId}
            onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
            options={[
              { value: "", label: "Select a group..." },
              ...groups.filter(g => g.project_status !== "REJECTED").map(g => ({ value: g.project_group_id, label: `GRP-${g.project_group_id} - ${g.project_group_name}` }))
            ]}
          />

          <Select
            label="Modification Category"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            options={[
              { value: "ARCHITECTURE", label: "Architectural Change" },
              { value: "FEATURE", label: "Feature Addition/Removal" },
              { value: "TECH_STACK", label: "Technology Stack Change" },
              { value: "SCOPE", label: "Scope Refinement" },
            ]}
          />

          <Input
            label="Modification Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Switch from REST to GraphQL"
          />

          <div>
            <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Detailed Instructions</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-bg-input text-text-primary text-sm border border-border-primary rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all min-h-[120px]"
              placeholder="Provide clear technical requirements for this modification..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border-secondary">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={raising} className="bg-indigo-600 hover:bg-indigo-500 text-white">
              {raising ? "Raising Request..." : "Submit Modification Request"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}