import type { NextApiRequest, NextApiResponse } from 'next';
import { readFileSync } from 'fs';
import { join } from 'path';
import { existsSync } from 'fs';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Enable CORS for Angular app
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Try to find and serve the remoteEntry.js file
  const possiblePaths = [
    join(process.cwd(), '.next', 'static', 'chunks', 'remoteEntry.js'),
    join(process.cwd(), '.next', 'dev', 'static', 'chunks', 'remoteEntry.js'),
  ];

  for (const filePath of possiblePaths) {
    if (existsSync(filePath)) {
      try {
        res.setHeader('Content-Type', 'application/javascript');
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        
        if (req.method === 'HEAD') {
          return res.status(200).end();
        }
        
        const fileContent = readFileSync(filePath, 'utf-8');
        return res.status(200).send(fileContent);
      } catch (error) {
        console.error('Error reading remoteEntry.js:', error);
      }
    }
  }

  return res.status(404).json({
    error: 'remoteEntry.js not found',
    checkedPaths: possiblePaths,
  });
}

