import { handleWildCards } from './_lib/wildcards.js';

export default async function handler(req, res) {
  return handleWildCards(req, res, {
    driveKey: process.env.GOOGLE_DRIVE_API_KEY || process.env.GEMINI_API_KEY,
    geminiKey: process.env.GEMINI_API_KEY
  });
}
