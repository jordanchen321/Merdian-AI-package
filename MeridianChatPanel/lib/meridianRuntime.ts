/**
 * Meridian chat talks to this API route on the same Next.js origin.
 *
 * One process: `npm run dev` runs the Next.js server — it serves both the React UI and
 * `app/meridian-stream/route.ts`. There is no separate backend to start or stop.
 * Press Ctrl+C in that terminal to shut everything down (closing only the browser tab does not stop the server).
 */
export const MERIDIAN_STREAM_API_PATH = '/meridian-stream' as const
