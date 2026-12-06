import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/solid-start/plugin/vite'
import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vite'
import { nitro } from "nitro/vite";

export default defineConfig(({ mode }) => ({

  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tanstackStart(),
    solid({ ssr: true }),
    tailwindcss(),
    mode !== 'development' && nitro(),
  ].filter(Boolean),
}))
