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

export interface Group {
  id: number
  title: string
  description: string
  category: string
}

export interface Member {
  id: number
  username: string
  role: string
  firstName: string
  lastName: string
}

export interface SearchUser {
  id: number
  username: string
  firstName?: string
  lastName?: string
  isMember: boolean
  isInvited: boolean
}

export interface JoinRequest {
  id: number
  username: string
  firstName: string
  lastName: string
}