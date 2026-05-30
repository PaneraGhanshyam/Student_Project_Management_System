"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Save, UserCircle } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Spinner from "../../../components/ui/Spinner";

interface StaffProfile {
  staff_name: string;
  email: string;
  staff_role: string;
}

export default function ExpertProfilePage() {
  const [profile, setProfile] = useState<StaffProfile | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get<StaffProfile>(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data);
      } catch {
        setProfile(null);
      }
    };
    fetchProfile();
  }, []);

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Panel Expert Profile"
        subtitle="Review your account details and security settings."
        icon={<UserCircle className="w-5 h-5" />}
      />

      <Card className="p-6">
        {profile ? (
          <div className="space-y-5">
            <Input label="Name" type="text" disabled value={profile.staff_name} />
            <Input label="Email Address" type="email" disabled value={profile.email} />
            <Input label="System Role" type="text" disabled value={profile.staff_role} className="uppercase font-bold" />

            <div className="pt-5 border-t border-border-primary">
              <h3 className="text-base font-bold text-text-primary mb-4">Change Password</h3>
              <div className="space-y-4">
                <Input type="password" placeholder="New Password" />
                <Input type="password" placeholder="Confirm New Password" />
              </div>
              <Button className="mt-4 gap-2">
                <Save className="w-4 h-4" /> Save Changes
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-12 flex justify-center">
            <Spinner className="text-accent" />
          </div>
        )}
      </Card>
    </div>
  );
}
