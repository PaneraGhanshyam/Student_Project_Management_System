"use client";

import { useState } from "react";
import { Filter, Search, UserCheck } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Select from "../../../components/ui/Select";

export default function ConvenerAttendancePage() {
  const [filter, setFilter] = useState("ALL");

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Attendance Monitoring"
        subtitle="Search and review student attendance records across project groups."
        icon={<UserCheck className="w-5 h-5" />}
      />

      <Card className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 pb-5 border-b border-border-primary">
          <div className="w-full lg:max-w-md">
            <Input icon={<Search className="w-4 h-4" />} type="text" placeholder="Search student or group..." />
          </div>
          <div className="w-full lg:w-64">
            <Select
              icon={<Filter className="w-4 h-4" />}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              options={[
                { value: "ALL", label: "All Records" },
                { value: "LOW", label: "Low Attendance < 75%" },
                { value: "EXCELLENT", label: "Excellent > 90%" },
              ]}
            />
          </div>
        </div>

        <div className="text-center py-12 text-text-muted border border-dashed border-border-primary rounded-lg bg-bg-tertiary/30">
          Search or filter to load departmental attendance data.
        </div>
      </Card>
    </div>
  );
}
