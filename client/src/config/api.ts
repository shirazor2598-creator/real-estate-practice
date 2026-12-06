/**
 * Base URL of the Marom Real Estate API.
 * Set VITE_API_URL at build time (e.g. in Vercel's environment variables); defaults to the local dev server.
 * A trailing slash is removed, so "https://api.example.com/" works too.
 */
export const API_BASE_URL: string = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')
