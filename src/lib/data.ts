import postgres from 'postgres'
import { ThreadList, Project, ProjectDetails } from './types'

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function fetchThreads() {
  try {
    return await sql<ThreadList[]>`
        SELECT t.*, c.name AS collection 
        FROM thread t 
        LEFT JOIN collection c ON t.collection_id = c.id
        ORDER BY t.number `;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the list of threads.');
  }
}

export async function fetchProjects() {
    try {
    return await sql<Project[]>`
        SELECT p.id, p.name
        FROM project p`;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the project list.');
  }
}

export async function getProject(id: number) {
  try {
    const data = await sql<ProjectDetails[]>`
        SELECT p.*, array_agg(t.number) AS thread_number
        FROM project p
        LEFT JOIN project_thread pt ON p.id = pt.project_id
        LEFT JOIN thread t ON pt.thread_id = t.id
        WHERE p.id = ${id}
        GROUP BY p.id, p.name`;
    
    return data[0];
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the project.');
  }
}

