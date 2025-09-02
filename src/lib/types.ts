export interface ProjectThread {
  id: number;
  number: string;
  amount: number;
}

export interface Thread extends ProjectThread {
  name: string;
  color: string;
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

export interface ProjectDetails extends Project {
  threads: ProjectThread[];
}
