export type Status =
  | "starting"
  | "running"
  | "cancelling"
  | "completed"
  | "interrupted"
  | "failed";
export interface Call {
  id: string;
  name: string;
  args: string;
  status: "running" | "ok" | "failed" | "interrupted";
  output?: string;
  seq?: number;
  count?: number;
  delta?: number;
  error?: string;
}
export interface Run {
  id: string;
  prompt: string;
  selected?: string;
  status: Status;
  calls: Call[];
  messages: { id: string; text: string; phase?: string }[];
  error?: string;
}
export interface Session {
  id: string;
  title: string;
  runs: Run[];
  closed?: boolean;
}
export interface StudioState {
  connection: "offline" | "connecting" | "ready" | "error";
  model: string;
  problem: string;
  sessions: Session[];
  active?: string;
}
