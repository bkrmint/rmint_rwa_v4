module.exports = {
  images: {
    domains: ['images.unsplash.com'],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    serverComponentsExternalPackages: [
      "@mastra/core",
      "@mastra/mcp",
      "@anthropic-ai/sdk",
      "@copilotkit/runtime",
      "@ai-sdk/anthropic",
    ],
  },
}; 