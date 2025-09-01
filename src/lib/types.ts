export interface Thread {
  id: number;
  number: string;
  amount: number;
}

export interface ThreadList extends Thread {
  name: string;
  color: string;
  collection_id: number;
  collection: string;
  is_discontinued: boolean;
}

export interface Project {
  id: number;
  name: string;
  status: string;
  created_at: string;
}

export interface ProjectDetails extends Project {
  threads: Thread[];
}
