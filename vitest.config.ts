import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/{index,protocol,btw-engine}.ts', 'src/client/{stream-client,store}.ts'],
      reporter: ['text', 'json-summary', 'html'],
      thresholds: { lines: 90, branches: 85 },
    },
    include: ['test/**/*.test.ts', 'test/**/*.test.tsx'],
  },
})
