"use client";

import { useState } from "react";
import { CopyPlus, Save } from "lucide-react";
import PageHeader from "../../../../../../components/ui/PageHeader";
import { Card } from "../../../../../../components/ui/Card";
import Button from "../../../../../../components/ui/Button";
import Input from "../../../../../../components/ui/Input";
import Select from "../../../../../../components/ui/Select";

export default function GuideModificationRequestCreatePage({ params }: { params: { id: string } }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      window.location.href = `/guide/project-groups/${params.id}`;
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Raise Modification Request"
        subtitle="Create a clear change request for the student team."
        icon={<CopyPlus className="w-5 h-5" />}
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Select
            label="Modification Type"
            required
            options={[
              { value: "", label: "Select the area requiring modification..." },
              { value: "CODE", label: "Code implementation" },
              { value: "DOCUMENT", label: "Documentation" },
              { value: "DESIGN", label: "System design" },
              { value: "OTHER", label: "Other" },
            ]}
          />

          <Input required label="Request Title" type="text" placeholder="Redo ERD mapping for users" />

          <div className="space-y-1">
            <label className="block text-sm font-medium text-text-primary">
              Detailed Instructions<span className="text-danger ml-0.5">*</span>
            </label>
            <textarea
              required
              rows={6}
              className="w-full bg-bg-input border border-border-input text-text-primary placeholder-text-muted rounded-lg text-sm p-3 transition-colors duration-150 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              placeholder="Describe exactly what students need to change and why..."
            />
          </div>

          <div className="pt-4 border-t border-border-primary flex flex-col-reverse sm:flex-row justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => window.history.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="w-4 h-4 mr-2" /> {loading ? "Saving..." : "Submit Request"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
