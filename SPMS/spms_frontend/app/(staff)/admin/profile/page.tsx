"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { UserCircle, KeyRound, Save, Phone, Mail, ShieldCheck, CheckCircle, Sparkles } from "lucide-react";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";
import Input from "../../../components/ui/Input";
import Spinner from "../../../components/ui/Spinner";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try { const token = localStorage.getItem("token"); const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/staff/profile`, { headers: { Authorization: `Bearer ${token}` } }); setProfile(res.data); } catch {} finally { setLoading(false); }
    };
    fetchProfile();
  }, []);

  const handlePasswordChange = async () => {
    if (!newPassword) return setMessage("Please enter a new password.");
    if (newPassword !== confirmPassword) return setMessage("Passwords do not match!");
    if (newPassword.length < 4) return setMessage("Must be 4+ chars.");
    setSaving(true); setMessage("");
    try { const token = localStorage.getItem("token"); await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/staff/${profile.staff_id}`, { password: newPassword }, { headers: { Authorization: `Bearer ${token}` } }); setMessage("Password updated successfully!"); setNewPassword(""); setConfirmPassword(""); }
    catch { setMessage("Failed to update password."); } finally { setSaving(false); }
  };

  if (loading) return <div className="flex-1 flex items-center justify-center min-h-[60vh]"><Spinner /></div>;

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25 animate-float">
          <UserCircle className="w-6 h-6 text-text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-text-primary tracking-tight">My Profile</h1>
          <p className="text-sm text-text-muted mt-0.5">View details and manage your password</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card-3d">
          <div className="card-3d-inner glass rounded-2xl overflow-hidden glow-border">
            <div className="relative p-6 text-center" style={{ background: "var(--accent-gradient)" }}>
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 50% 0%, white 0%, transparent 60%)" }} />
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-white/20 mx-auto flex items-center justify-center text-text-primary text-3xl font-black backdrop-blur-sm border border-white/20">
                  {profile?.staff_name?.charAt(0).toUpperCase()}
                </div>
                <h2 className="mt-4 text-lg font-black text-text-primary">{profile?.staff_name}</h2>
                <span className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-text-primary/70">
                  <ShieldCheck className="w-3.5 h-3.5" />{profile?.staff_role}
                </span>
              </div>
            </div>
            <div className="p-5 space-y-3.5">
              <div className="flex items-center gap-2.5 text-sm">
                <div className="p-1.5 rounded-lg bg-accent-light"><Mail className="w-3.5 h-3.5 text-accent" /></div>
                <span className="text-text-secondary">{profile?.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <div className="p-1.5 rounded-lg bg-success-light"><Phone className="w-3.5 h-3.5 text-success" /></div>
                <span className="text-text-secondary">{profile?.phone || "Not set"}</span>
              </div>
              {profile?.description && (
                <div className="pt-3 border-t border-border-secondary">
                  <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Description</p>
                  <p className="text-sm text-text-secondary">{profile.description}</p>
                </div>
              )}
              <div className="pt-3 border-t border-border-secondary">
                <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold mb-1">Status</p>
                <Badge variant={profile?.is_active ? "success" : "danger"} dot>{profile?.is_active ? "Active" : "Inactive"}</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Password Change */}
        <div className="lg:col-span-2 card-3d">
          <div className="card-3d-inner glass rounded-2xl p-6 glow-border h-full">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border-secondary">
              <div className="p-2 rounded-xl bg-accent-light"><KeyRound className="w-4 h-4 text-accent" /></div>
              <h3 className="text-base font-bold text-text-primary">Change Password</h3>
            </div>
            {message && (
              <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center animate-scale-in ${message.includes("success") ? "bg-success-light text-success" : "bg-danger-light text-danger"}`}>
                <CheckCircle className="w-4 h-4 mr-2" />{message}
              </div>
            )}
            <div className="space-y-4 max-w-md">
              <Input label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" />
              <Input label="Confirm Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" />
              <Button icon={<Save className="w-4 h-4" />} onClick={handlePasswordChange} loading={saving}>Update Password</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
