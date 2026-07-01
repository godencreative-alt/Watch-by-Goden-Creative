// Data provider — live GODENPG v2 API. nginx injects Bearer key server-side.
// Fallback: swap to mockApi if API down → import { mockApi } from './mock.js';
export { api } from './api.js';
