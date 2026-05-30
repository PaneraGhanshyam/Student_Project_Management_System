"use client";

import { BarChart, Download, FileText, Users, FolderKanban, UserCheck, Sparkles } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import Button from "../../../components/ui/Button";

export default function ReportsPage() {
  const reports = [
    { title: "Project Status Report", desc: "Comprehensive log of all projects with workflow status, assigned guides, and completion dates.", icon: FolderKanban, gradient: "from-indigo-500 to-violet-500", shadow: "shadow-indigo-500/20" },
    { title: "Guide-wise Report", desc: "How many projects assigned to each guide with aggregate status.", icon: Users, gradient: "from-emerald-500 to-teal-500", shadow: "shadow-emerald-500/20" },
    { title: "Attendance Log", desc: "Student attendance across all system meetings with per-student breakdowns.", icon: UserCheck, gradient: "from-blue-500 to-cyan-500", shadow: "shadow-blue-500/20" },
    { title: "Modification History", desc: "Archive of all modification requests spanning all project groups.", icon: FileText, gradient: "from-amber-500 to-orange-500", shadow: "shadow-amber-500/20" },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader title="Reports & Analytics" subtitle="Generate and download comprehensive system reports" icon={<BarChart className="w-5 h-5" />} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 stagger-children">
        {reports.map((r, i) => {
          const Icon = r.icon;
          return (
            <div key={i} className="card-3d">
              <div className="card-3d-inner glass rounded-xl p-6 glow-border group">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${r.gradient} shadow-lg ${r.shadow} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-5 h-5 text-text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-text-primary">{r.title}</h3>
                    <p className="text-xs text-text-muted mt-1 leading-relaxed">{r.desc}</p>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-border-secondary flex gap-2">
                  <Button variant="outline" size="sm" icon={<Download className="w-3.5 h-3.5" />}>PDF</Button>
                  <Button variant="ghost" size="sm" icon={<Download className="w-3.5 h-3.5" />}>Excel</Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
