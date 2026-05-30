"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";
import SearchableSelect from "../../../components/ui/SearchableSelect";
import Button from "../../../components/ui/Button";
import Spinner from "../../../components/ui/Spinner";
import { Users, BookOpen, Layers, Github } from "lucide-react";

export default function RegisterProjectGroup() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [types, setTypes] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);

  const [formData, setFormData] = useState({
    group_name: "",
    project_title: "",
    project_area: "",
    description: "",
    projectTypeId: "",
    githubUrl: "",
    memberIds: [] as string[]
  });

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const h = { headers: { Authorization: `Bearer ${token}` } };

        const [typesRes, studentsRes, profileRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/project-types`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students`, h),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, h)
        ]);
        setTypes((typesRes.data || []).filter((t: any) => t.is_active !== false));
        setStudents((studentsRes.data || []).filter((s: any) => s.is_active !== false && s.student_id !== profileRes.data.student_id));
        setMe(profileRes.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load project types.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/project-groups`,
        {
          group_name: formData.group_name,
          project_title: formData.project_title,
          project_area: formData.project_area,
          description: formData.description,
          projectTypeId: Number(formData.projectTypeId),
          githubUrl: formData.githubUrl,
          memberIds: formData.memberIds.filter(id => id).map(Number)
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      router.replace("/project-groups/my-group");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to register project group.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center mt-20">
        <Spinner className="text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Register Project Environment"
        subtitle="Create your new project group. You will automatically be assigned as the Group Leader."
      />

      <form onSubmit={handleSubmit}>
        <Card className="p-8 border-t-4 border-t-emerald-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />

          <div className="relative z-10 space-y-8">
            {/* Section 1: Group Identity */}
            <div>
              <h3 className="text-lg font-bold text-text-primary mb-5 flex items-center gap-2 border-b border-border-primary pb-3">
                <Users className="w-5 h-5 text-emerald-400" />
                Group & Domain Setup
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input
                  label="Team / Group Name"
                  placeholder="e.g., Team Alpha"
                  required
                  value={formData.group_name}
                  onChange={(e) => setFormData({ ...formData, group_name: e.target.value })}
                />
                <Select
                  label="Project Type"
                  required
                  value={formData.projectTypeId}
                  onChange={(e) => setFormData({ ...formData, projectTypeId: e.target.value })}
                  options={[
                    { value: "", label: "— Select a project type —" },
                    ...types.map((t) => ({ value: String(t.project_type_id), label: t.project_type_name }))
                  ]}
                />
              </div>
            </div>

            {/* Section 1.5: Team Members */}
            <div>
              <h3 className="text-lg font-bold text-text-primary mb-5 flex items-center gap-2 border-b border-border-primary pb-3">
                <Users className="w-5 h-5 text-emerald-400" />
                Team Members (Optional)
              </h3>
              <p className="text-sm text-text-muted mb-4">Select up to 3 additional students to join your group. They must be registered and active.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[0, 1, 2].map(index => (
                  <SearchableSelect
                    key={index}
                    label={`Member ${index + 2}`}
                    value={formData.memberIds[index] || ""}
                    onChange={(val) => {
                      const newMembers = [...formData.memberIds];
                      newMembers[index] = val;
                      setFormData({ ...formData, memberIds: newMembers });
                    }}
                    options={students
                      .filter(s => {
                        const id = String(s.student_id);
                        if (id === formData.memberIds[index]) return true;
                        return !formData.memberIds.includes(id);
                      })
                      .map(s => ({ value: String(s.student_id), label: `${s.student_name} (${s.email})` }))
                    }
                  />
                ))}
              </div>
            </div>

            {/* Section 2: Project Specifications */}
            <div>
              <h3 className="text-lg font-bold text-text-primary mb-5 flex items-center gap-2 border-b border-border-primary pb-3">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                Project Proposal
              </h3>
              <div className="space-y-5">
                <Input
                  label="Proposed Project Title"
                  placeholder="e.g., Smart Campus Navigation System"
                  required
                  value={formData.project_title}
                  onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
                />
                <Input
                  label="Primary Tech Area"
                  placeholder="e.g., Web Development, Machine Learning, IoT"
                  required
                  value={formData.project_area}
                  icon={<Layers />}
                  onChange={(e) => setFormData({ ...formData, project_area: e.target.value })}
                />
                
                <Input
                  label="GitHub Repository URL"
                  placeholder="https://github.com/username/repo"
                  required
                  value={formData.githubUrl}
                  icon={<Github />}
                  onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                />

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-primary">
                    Project Abstract / Details <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    className="w-full bg-bg-input border border-border-input text-text-primary rounded-lg text-sm p-4 h-32 outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 resize-y relative z-10 transition-colors"
                    placeholder="Describe the main objectives and scope of your project in detail..."
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Info Box */}
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-sm flex items-start gap-3">
              <span className="text-lg">ℹ️</span>
              <span>
                By completing this registration, you will systematically become the <strong>Group Leader</strong>. You can invite additional members or manage settings from the Group Hub later.
              </span>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-border-primary">
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="shadow-[0_0_20px_rgba(16,185,129,0.3)] bg-emerald-600 hover:bg-emerald-500 px-10"
              >
                {submitting ? "Forming Group..." : "Create Group & Proposal"}
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
}
