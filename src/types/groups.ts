export interface GroupEvent {
  id: number;
  title: string;
  description: string;
  event_time: string;   // ISO/timestamp string from DB
  created_at: string;   // ISO/timestamp string from DB
  creator_id: number;
  response?: string;     // null when no response
  responses_summary?: {
    going?: number;
    "not going"?: number;
    maybe?: number;
  };  // optional if not included
}
