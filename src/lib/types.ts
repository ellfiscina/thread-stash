export interface Thread {
    id: number;
    number: string;
    name: string;
    color: string;
    amount: number;
    is_discontinued: boolean;
}

export interface ThreadList extends Thread {
    collection_id: number;
    collection: string;
}

export type Project = {
    id: number;
    name: string;
}

export type ProjectDetails = {
    id: number;
    name: string;
    thread_number: number[];
}