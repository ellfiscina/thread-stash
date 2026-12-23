export interface ProjectThread {
  id: number;
  number: string;
  name: string | null;
  // Skeins owned
  amount: number;
  // Skeins the project needs, when known
  needed: number | null;
}

export interface Thread {
  id: number;
  number: string;
  // Null for threads imported from outside the DMC stranded cotton table
  name: string | null;
  color: string | null;
  amount: number;
  is_discontinued: boolean;
}

export interface ThreadList extends Thread {
  collection_id: number;
  collection: string;
}

export interface Project {
  id: number;
  name: string;
  status: string;
  created_at: string;
}

export interface ProjectSummary extends Project {
  total: number;
  missing: number;
}

export interface ProjectDetails extends Project {
  threads: ProjectThread[];
}

export interface ThreadNeed {
  code: string;
  skeins: number;
}

// How saved amounts meet the ones already there: 'set' overwrites the threads
// listed, 'add' adds to them, 'replace' also sets every other thread to 0.
export type SaveMode = 'set' | 'add' | 'replace';

export interface ProjectChanges {
  name: string;
  // Skeins needed, for threads already on the project
  changed: { id: number; skeins: number }[];
  // Ids of threads to take off the project
  removed: number[];
  added: ThreadNeed[];
}

export interface ActionResult {
  ok: boolean;
  message?: string;
  id?: number;
}
