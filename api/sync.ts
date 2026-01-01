
// This is a conceptual Vercel API route. 
// You would use a library like 'pg' or 'postgres' to talk to Neon.
import { VercelRequest, VercelResponse } from '@vercel/node';
import postgres from 'postgres';

const sql = postgres(process.env.DATABASE_URL!);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'POST') {
    const { story } = req.body;
    // Simple UPSERT logic for the story
    await sql`
      INSERT INTO stories (id, data, last_modified) 
      VALUES (${story.id}, ${JSON.stringify(story)}, ${story.lastModified})
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, last_modified = EXCLUDED.last_modified
    `;
    return res.status(200).json({ success: true });
  }

  if (req.method === 'GET') {
    const { id } = req.query;
    const [row] = await sql`SELECT data FROM stories WHERE id = ${id as string}`;
    return res.status(200).json(row?.data || null);
  }
}
