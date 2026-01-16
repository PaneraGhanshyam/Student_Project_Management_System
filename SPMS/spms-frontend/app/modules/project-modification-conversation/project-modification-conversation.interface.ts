export type SenderType = "STAFF" | "STUDENT";

export interface ProjectModificationConversation {
  conversation_id: number;

  modification_request_id: number;

  sender_type: SenderType;
  sender_id: number;

  message: string;
  created_at: string;
}
