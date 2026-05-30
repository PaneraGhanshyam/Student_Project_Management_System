import { Card } from "./Card";
import { Lock, Clock } from "lucide-react";

export default function PendingApprovalLock() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4 animate-in fade-in zoom-in duration-500">
      <Card className="max-w-md w-full p-8 text-center border-t-4 border-t-amber-500 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 to-transparent opacity-50"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-amber-500/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
            <Lock className="w-10 h-10 text-amber-400" />
          </div>
          
          <h2 className="text-2xl font-bold text-text-primary mb-3">Workspace Locked</h2>
          <p className="text-text-muted text-sm leading-relaxed mb-6">
            Your project proposal has been successfully submitted and is currently in the <strong className="text-amber-400">PENDING APPROVAL</strong> status. 
          </p>

          <div className="w-full bg-bg-surface border border-border-secondary rounded-xl p-4 flex items-start gap-4 text-left">
            <Clock className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-text-primary font-medium text-sm mb-1">Awaiting Guide Approval</h4>
              <p className="text-text-muted text-xs">
                These workspace features will automatically unlock once a Guide officially claims and approves your project proposal.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
