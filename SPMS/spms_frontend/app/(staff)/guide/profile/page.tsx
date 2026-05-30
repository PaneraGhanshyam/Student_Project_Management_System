"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { UserCircle, Save, Mail, Edit3, Shield, Phone } from "lucide-react";
import PageHeader from "../../../components/ui/PageHeader";
import { Card } from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Spinner from "../../../components/ui/Spinner";

export default function GuideProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Password Form
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passMessage, setPassMessage] = useState("");

  // Profile Form
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setPhone(res.data.phone || "");
    } catch (e) {
      console.error("Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);



  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage("");
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/staff/${profile.staff_id}`, 
        { phone }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfileMessage("Profile successfully updated!");
      await fetchProfile();
    } catch (err) {
      setProfileMessage("Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPassMessage("Passwords do not match");
      return;
    }
    if (!newPassword) return;

    setSavingPassword(true);
    setPassMessage("");
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/staff/${profile.staff_id}`, 
        { password: newPassword }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPassMessage("Password successfully updated!");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPassMessage("Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <PageHeader title="Guide Profile" subtitle="Manage your staff identity and security settings." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Identity Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="flex flex-col items-center text-center p-8 border-t-4 border-t-indigo-500 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center mb-6 relative z-10">
              <UserCircle className="w-12 h-12 text-indigo-500" />
            </div>
            
            <h2 className="text-2xl font-bold text-text-primary relative z-10">{profile?.staff_name}</h2>
            <p className="text-indigo-600 font-medium mb-6 relative z-10">{profile?.staff_role}</p>
          </Card>
        </div>

        {/* Right Col: Settings & Contacts */}
        <div className="lg:col-span-2 space-y-6">
          
          <Card className="p-6">
            <h3 className="text-xl font-bold text-text-primary flex items-center gap-2 mb-6">
              <Edit3 className="w-5 h-5 text-indigo-500" /> Profile Details
            </h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input label="Email Address" value={profile?.email} disabled={true} icon={<Mail />} />
                <Input label="System Role" value={profile?.staff_role} disabled={true} />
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

              {profileMessage && (
                <div className={`p-3 rounded-lg text-sm border ${profileMessage.includes("success") ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                  {profileMessage}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={savingProfile} className="px-8 bg-indigo-600 hover:bg-indigo-500 text-white">
                  {savingProfile ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6 border-l-4 border-l-orange-500">
            <h3 className="text-xl font-bold text-text-primary flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-orange-500" /> Security Settings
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
                <div className={`p-3 rounded-lg text-sm border ${passMessage.includes("success") ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-red-50 text-red-600 border-red-200"}`}>
                  {passMessage}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={savingPassword || !newPassword} className="px-8 bg-indigo-600 hover:bg-indigo-500 text-white">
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