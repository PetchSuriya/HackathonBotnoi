import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: { input: ['index.html', 'login.html', 'dashboard.html', 'analysis.html', 'agents.html', 'agent.html', 'tools.html', 'knowledge.html', 'channels.html', 'telephony.html', 'chat-channels.html', 'outbound.html', 'developers.html', 'billing.html', 'chatbots.html', 'chat-test.html', 'members.html', 'profile.html', 'notifications.html', 'chat-dashboard.html', 'chat-analysis.html', 'chat-tools.html', 'chat-knowledge.html', 'chat-members.html'] },
  },
})
