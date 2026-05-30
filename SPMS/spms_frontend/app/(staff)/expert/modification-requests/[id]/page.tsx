"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "../../../../components/ui/PageHeader";
import { Card } from "../../../../components/ui/Card";
import Badge from "../../../../components/ui/Badge";
import Spinner from "../../../../components/ui/Spinner";
import Button from "../../../../components/ui/Button";
import { Send, Clock, UserCircle, CheckCircle, ArrowLeft, MessageSquare, ShieldAlert, Ban } from "lucide-react";

export default function ExpertModRequestThread() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [request, setRequest] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchThread = async () => {
    try {
      const token = localStorage.getItem("token");
      const h = { headers: { Authorization: `Bearer ${token}` } };
      const reqRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/modification-requests/${id}`, h);
      setRequest(reqRes.data);
      const msgRes = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/modification-requests/${id}/messages`, h);
      setMessages(msgRes.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchThread(); }, [id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/modification-requests/${id}/messages`, { message: newMessage }, { headers: { Authorization: `Bearer ${token}` } });
      setNewMessage("");
      await fetchThread();
    } catch (err) { console.error(err); }
    finally { setSending(false); }
  };

  const handleReview = async (status: string) => {
    if (!confirm(`Transition to ${status}?`)) return;
    setUpdatingStatus(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/modification-requests/${id}/review`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      await fetchThread();
    } catch (err) { console.error(err); }
    finally { setUpdatingStatus(false); }
  };

  if (loading) return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;
  if (!request) return <Card className="p-10 text-center mt-10"><p className="text-text-primary">Not found.</p><Button onClick={() => router.back()} variant="ghost">Back</Button></Card>;

  const isClosed = request.status === "CLOSED";

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => router.back()} className="text-text-muted hover:text-text-primary transition-colors"><ArrowLeft className="w-5 h-5" /></button>
        <span className="text-sm text-text-muted font-medium uppercase tracking-wider">Expert Review Panel</span>
      </div>
      <PageHeader title={request.request_title} subtitle="Review student submissions and provide technical feedback." />

      <Card className="p-6 border-t-4 border-t-indigo-500 overflow-hidden relative">
        <div className="absolute right-0 top-0 bottom-0 w-64 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Badge variant={request.status === "CLOSED" ? "success" : request.status === "UNDER_REVIEW" ? "info" : "warning"}>{request.status}</Badge>
              <Badge variant="neutral">{request.request_type}</Badge>
            </div>
            {request.status === "UNDER_REVIEW" && (
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => handleReview("REOPENED")} disabled={updatingStatus} className="gap-2 bg-rose-600 hover:bg-rose-500"><Ban className="w-4 h-4" /> Reject</Button>
                <Button size="sm" onClick={() => handleReview("CLOSED")} disabled={updatingStatus} className="gap-2 bg-emerald-600 hover:bg-emerald-500"><CheckCircle className="w-4 h-4" /> Approve</Button>
              </div>
            )}
          </div>
          <div className="bg-bg-surface p-5 rounded-xl border border-border-secondary">
            <h4 className="text-xs uppercase text-text-muted font-bold tracking-wider mb-2 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Original Request</h4>
            <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">{request.request_description}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-10"><div className="inline-block p-4 rounded-full bg-bg-surface border border-dashed border-border-primary mb-3"><MessageSquare className="w-6 h-6 text-text-muted" /></div><p className="text-text-muted text-sm">No messages yet.</p></div>
        ) : (
          messages.map((msg, i) => {
            const isExpert = msg.sender_type !== "STUDENT";
            return (
              <div key={msg.conversation_id || i} className={`relative flex items-start gap-3 ${isExpert ? "flex-row-reverse" : ""}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isExpert ? "bg-indigo-500" : "bg-orange-500"}`}>
                  {isExpert ? <ShieldAlert className="w-5 h-5 text-text-primary" /> : <UserCircle className="w-5 h-5 text-text-primary" />}
                </div>
                <Card className={`flex-1 p-4 ${isExpert ? "border-indigo-500/30 bg-indigo-500/5" : "border-orange-500/30 bg-orange-500/5"}`}>
                  <div className={`flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider ${isExpert ? "justify-end text-indigo-400" : "text-orange-400"}`}>
                    {isExpert ? "You (Expert)" : "Student"}
                    <span className="text-text-muted flex items-center gap-1 font-normal normal-case"><Clock className="w-3 h-3" /> {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-text-primary text-sm whitespace-pre-wrap">{msg.message}</p>
                </Card>
              </div>
            );
          })
        )}
      </div>

      {!isClosed && (
        <Card className="p-4 mt-8 border border-indigo-500/30">
          <form onSubmit={handleSend} className="flex gap-3 items-end">
            <textarea className="flex-1 bg-bg-input border border-border-input text-text-primary rounded-lg text-sm p-3 h-20 outline-none focus:ring-2 focus:ring-indigo-500/50 resize-y" placeholder="Your technical feedback..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
            <Button type="submit" disabled={sending || !newMessage.trim()} className="px-6 h-[4.5rem]"><Send className="w-5 h-5" /></Button>
          </form>
        </Card>
      )}
      {isClosed && <Card className="p-4 mt-8 bg-emerald-500/10 border-emerald-500/20 text-center text-emerald-400 font-medium"><CheckCircle className="w-5 h-5 mx-auto mb-2" /> Request closed.</Card>}
    </div>
  );
}
