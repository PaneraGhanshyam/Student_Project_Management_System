"use client";

import { useState } from "react";
import { CalendarPlus, Save } from "lucide-react";
import PageHeader from "../../../../components/ui/PageHeader";
import { Card } from "../../../../components/ui/Card";
import Button from "../../../../components/ui/Button";
import Input from "../../../../components/ui/Input";
import Select from "../../../../components/ui/Select";

export default function GuideMeetingsCreatePage() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      window.location.href = "/guide/meetings";
    }, 1000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Schedule New Meeting"
        subtitle="Set a project group, date, location, and agenda for the next guide meeting."
        icon={<CalendarPlus className="w-5 h-5" />}
      />

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Select
            label="Project Group"
            required
            options={[{ value: "", label: "Select a group you are guiding..." }]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Date & Time" required type="datetime-local" />
            <Input label="Location / Platform" required type="text" placeholder="Lab 3, Zoom link, or room number" />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-text-primary">
              Meeting Purpose / Agenda<span className="text-danger ml-0.5">*</span>
            </label>
            <textarea
              required
              rows={4}
              className="w-full bg-bg-input border border-border-input text-text-primary placeholder-text-muted rounded-lg text-sm p-3 transition-colors duration-150 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              placeholder="Describe the topics to be discussed..."
            />
          </div>

          <div className="pt-4 border-t border-border-primary flex flex-col-reverse sm:flex-row justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => window.history.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="w-4 h-4 mr-2" /> {loading ? "Saving..." : "Save Meeting"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
