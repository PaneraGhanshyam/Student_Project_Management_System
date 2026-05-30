"use client";

import { Download, PieChart } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";

const reports = [
  {
    title: "Faculty Evaluation Status",
    desc: "View how many projects have been completely evaluated by specific faculty members.",
  },
  {
    title: "Milestone Completion Summary",
    desc: "Aggregate completion status across design, implementation, and review work.",
  },
];

export default function ConvenerReportsPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Departmental Reports"
        subtitle="Export project and faculty monitoring summaries."
        icon={<PieChart className="w-5 h-5" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reports.map((report) => (
          <Card key={report.title} className="p-6 border-t-4 border-t-accent">
            <h3 className="font-bold text-lg text-text-primary mb-2">{report.title}</h3>
            <p className="text-text-muted text-sm mb-5 leading-relaxed">{report.desc}</p>
            <Button variant="secondary" className="gap-2">
              <Download className="w-4 h-4" /> Download Report
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
