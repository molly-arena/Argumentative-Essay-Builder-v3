import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // IMPORTANT: Change this to '/repo-name/' if deploying to https://user.github.io/repo-name/
  base: './', 
  define: {
    // This allows process.env.API_KEY to work in the frontend for the specific way the AI SDK expects it 
    // (though usually VITE_ prefix is preferred in Vite, we shim it here for compatibility)
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY),
    'process.env.GOOGLE_CLIENT_ID': JSON.stringify("718634657130-l2p7tpjucfsn9p3n7f40hgppgm47fok0.apps.googleusercontent.com")
  }
});