"use client";

import PageHeader from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import { FileText } from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="My Submissions" 
        subtitle="Upload and manage weekly reports, design documents, and final thesis."
      />
      
      <Card className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 flex items-center justify-center mb-6">
          <FileText className="w-8 h-8 text-indigo-400" />
        </div>
        <h3 className="text-xl font-bold text-text-primary mb-2">No Reports Required Yet</h3>
        <p className="text-text-muted max-w-sm">
          Tracking modules for progress reports are currently disabled until your project group status is officially verified by your guide.
        </p>
      </Card>
    </div>
  );
}
