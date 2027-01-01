import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base:'./',
  plugins:[react(),tailwindcss()],
  build:{rollupOptions:{output:{
    manualChunks(id){
      if(id.includes('@mediapipe/tasks-vision'))return 'vision';
      if(id.includes('@supabase/'))return 'supabase';
      if(id.includes('roster.generated.json'))return 'roster';
    },
  }}},
});
