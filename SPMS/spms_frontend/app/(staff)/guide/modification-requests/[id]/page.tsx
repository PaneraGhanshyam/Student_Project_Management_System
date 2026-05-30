"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import PageHeader from "../../../../components/ui/PageHeader";
import { Card } from "../../../../components/ui/Card";
import Badge from "../../../../components/ui/Badge";
import Spinner from "../../../../components/ui/Spinner";
import Button from "../../../../components/ui/Button";
import { Send, Clock, UserCircle, CheckCircle, ArrowLeft, RefreshCw, MessageSquare, ShieldAlert, Ban } from "lucide-react";

export default function GuideModRequestConversationThread() {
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
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchThread(); }, [id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/modification-requests/${id}/messages`,
        { message: newMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewMessage("");
      await fetchThread();
    } catch (err) {
      console.error("Failed to send message", err);
    } finally {
      setSending(false);
    }
  };

  const handleReviewAction = async (newStatus: string) => {
    if (!confirm(`Are you sure you want to transition this request to ${newStatus}?`)) return;
    setUpdatingStatus(true);
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/modification-requests/${id}/review`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchThread();
    } catch (err) {
      console.error("Failed to review request", err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center mt-20"><Spinner className="text-indigo-400" /></div>;
  }

  if (!request) {
    return (
      <Card className="p-10 text-center max-w-md mx-auto mt-10">
        <h3 className="text-xl font-bold text-text-primary mb-2">Request Not Found</h3>
        <Button onClick={() => router.back()} variant="ghost">Go Back</Button>
      </Card>
    );
  }

  const isClosed = request.status === "CLOSED";

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={() => router.back()} className="text-text-muted hover:text-text-primary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm text-text-muted font-medium uppercase tracking-wider">Guide Review Panel</span>
      </div>

      <PageHeader
        title={request.request_title}
        subtitle="Discuss requirements and officially review student commits."
      />

      <Card className="p-6 border-t-4 border-t-indigo-500 overflow-hidden relative">
        <div className="absolute right-0 top-0 bottom-0 w-64 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Badge variant={
                request.status === "CLOSED" ? "success" : 
                request.status === "UNDER_REVIEW" ? "info" : 
                "warning"
              }>{request.status}</Badge>
              <Badge variant="neutral">{request.request_type}</Badge>
            </div>
            
            {/* Guide Review Flow Buttons */}
            <div className="flex items-center gap-2">
               {request.status === "OPEN" && (
                 <Badge variant="warning" className="px-3 py-1.5 shadow-lg border border-warning/20">
                    <Clock className="w-4 h-4 mr-2 inline" /> Waiting for students to start
                 </Badge>
               )}
               {request.status === "IN_PROGRESS" && (
                 <Badge variant="warning" className="px-3 py-1.5 shadow-lg border border-warning/20">
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin-slow inline" /> Students working...
                 </Badge>
               )}
               {request.status === "UNDER_REVIEW" && (
                 <>
                   <Button size="sm" onClick={() => handleReviewAction("REOPENED")} disabled={updatingStatus} className="gap-2 bg-rose-600 hover:bg-rose-500">
                      <Ban className="w-4 h-4" /> Reject & Reopen
                   </Button>
                   <Button size="sm" onClick={() => handleReviewAction("CLOSED")} disabled={updatingStatus} className="gap-2 bg-emerald-600 hover:bg-emerald-500">
                      <CheckCircle className="w-4 h-4" /> Approve & Close
                   </Button>
                 </>
               )}
            </div>
          </div>

          <div className="bg-bg-surface p-5 rounded-xl border border-border-secondary">
            <h4 className="text-xs uppercase text-text-muted font-bold tracking-wider mb-2 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Original Directive Issued
            </h4>
            <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">{request.request_description}</p>
          </div>
        </div>
      </Card>

      {/* Message Thread */}
      <div className="space-y-4 relative before:absolute before:inset-0 before:ml-7 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
        
        {messages.length === 0 ? (
          <div className="text-center py-10 relative z-10">
            <div className="inline-block p-4 rounded-full bg-bg-surface border border-dashed border-border-primary mb-3">
              <MessageSquare className="w-6 h-6 text-text-muted" />
            </div>
            <p className="text-text-muted text-sm">No messages yet. Lead the conversation!</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isGuide = msg.sender_type !== "STUDENT"; // Any staff is considered Guide-side here
            return (
              <div key={msg.conversation_id || i} className={`relative flex items-center justify-between md:justify-normal w-full group ${isGuide ? "md:flex-row-reverse" : ""}`}>
                {/* Timeline dot */}
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-bg-primary shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${isGuide ? "bg-indigo-500 text-white" : "bg-orange-500 text-white"}`}>
                  {isGuide ? <ShieldAlert className="w-5 h-5" /> : <UserCircle className="w-5 h-5" />}
                </div>
                {/* Message Bubble */}
                <div className={`w-full md:w-[calc(50%-2.5rem)] p-4 rounded-2xl shadow-sm border border-border-secondary relative ${isGuide ? "bg-indigo-500/10 border-indigo-500/20 text-text-primary" : "bg-bg-surface"}`}>
                  <p className="text-sm leading-relaxed mb-2 whitespace-pre-wrap">{msg.message}</p>
                  <p className="text-[10px] text-text-muted font-bold tracking-wider uppercase text-right">
                    {new Date(msg.created_at || Date.now()).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Form */}
      {!isClosed && (
        <Card className="p-4 fixed bottom-0 left-0 right-0 md:static md:bottom-auto border-t md:border border-border-primary rounded-none md:rounded-2xl z-20 bg-bg-primary md:bg-bg-surface/80 md:backdrop-blur-xl shadow-[0_-10px_30px_rgba(0,0,0,0.05)] md:shadow-sm">
          <form onSubmit={handleSendMessage} className="flex gap-3 max-w-4xl mx-auto">
            <input 
              type="text" 
              value={newMessage} 
              onChange={(e) => setNewMessage(e.target.value)} 
              placeholder="Provide technical feedback or requirements..." 
              className="flex-1 bg-bg-input border border-border-primary rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-text-primary placeholder-text-muted shadow-inner"
            />
            <Button type="submit" disabled={sending || !newMessage.trim()} className="shrink-0 px-6 bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]">
              {sending ? <Spinner className="w-4 h-4" /> : <Send className="w-4 h-4 mr-2" />} 
              {sending ? "" : "Send"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}