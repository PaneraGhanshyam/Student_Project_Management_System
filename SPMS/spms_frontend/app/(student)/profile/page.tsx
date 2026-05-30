"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import PageHeader from "../../components/ui/PageHeader";
import { Card } from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import { UserCircle, Shield, Mail, Phone, Edit3 } from "lucide-react";

interface StudentProfileData {
  student_id: number;
  student_name?: string;
  email?: string;
  enrollment_number?: string;
  phone?: string;
  description?: string;
}

export default function StudentProfile() {
  const [profile, setProfile] = useState<StudentProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile Form
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  // Password Form
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passMessage, setPassMessage] = useState("");

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/students/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setPhone(res.data.phone || "");
      setDescription(res.data.description || "");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    setProfileMessage("");
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/students/${profile.student_id}`, 
        { phone, description }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfileMessage("Profile successfully updated!");
      await fetchProfile();
    } catch {
      setProfileMessage("Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    if (newPassword !== confirmPassword) {
      setPassMessage("Passwords do not match");
      return;
    }
    if (!newPassword) return;

    setSavingPassword(true);
    setPassMessage("");
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/students/${profile.student_id}`, 
        { password: newPassword }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPassMessage("Password successfully updated!");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPassMessage("Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="My Profile" subtitle="Manage your academic identity and security settings." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Identity Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="flex flex-col items-center text-center p-8 border-t-4 border-t-indigo-500 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="w-24 h-24 rounded-full bg-indigo-500/20 flex items-center justify-center mb-6 relative z-10">
              <UserCircle className="w-12 h-12 text-indigo-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-text-primary relative z-10">{profile?.student_name}</h2>
            <p className="text-accent font-medium relative z-10">Student</p>
            {profile?.enrollment_number && (
              <p className="text-text-muted text-sm mt-1 mb-6 relative z-10">Enr No: {profile.enrollment_number}</p>
            )}
            {!profile?.enrollment_number && <div className="mb-6"></div>}
            
          </Card>
        </div>

        {/* Right Col: Settings & Contacts */}
        <div className="lg:col-span-2 space-y-6">
          
          <Card className="p-6">
            <h3 className="text-xl font-bold text-text-primary flex items-center gap-2 mb-6">
              <Edit3 className="w-5 h-5 text-accent" /> Profile Details
            </h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-6">
                <Input label="Email Address" value={profile?.email} disabled={true} icon={<Mail />} />
              </div>
              <div className="grid grid-cols-1 gap-6">
                <Input 
                  label="Phone Number" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} 
                  minLength={10}
                  maxLength={10}
                  pattern="\d{10}"
                  title="Must be exactly 10 digits"
                  placeholder="9876543210" 
                  icon={<Phone />} 
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-text-primary">Short Bio / Description</label>
                <textarea 
                  className="w-full bg-bg-input border border-border-input text-text-primary rounded-lg text-sm p-3 h-24 outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent resize-y transition-colors"
                  placeholder="Tell us a bit about your interests and skills..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {profileMessage && (
                <div className={`p-3 rounded-lg text-sm border ${profileMessage.includes("success") ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
                  {profileMessage}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={savingProfile} className="px-8 bg-indigo-600 hover:bg-indigo-500">
                  {savingProfile ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6 border-l-4 border-l-orange-500">
            <h3 className="text-xl font-bold text-text-primary flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-warning" /> Security Settings
            </h3>
            
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input 
                  label="New Password" 
                  type="password" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  placeholder="••••••••" 
                />
                <Input 
                  label="Confirm Password" 
                  type="password" 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  placeholder="••••••••" 
                />
              </div>

              {passMessage && (
                <div className={`p-3 rounded-lg text-sm border ${passMessage.includes("success") ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
                  {passMessage}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={savingPassword || !newPassword} className="px-8">
                  {savingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          </Card>

        </div>
      </div>
    </div>
  );
}
