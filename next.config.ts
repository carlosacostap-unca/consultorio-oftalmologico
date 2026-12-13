import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/api/pacientes/fichas-duplicadas": ["./data/DATOMED.DBF"],
  },
  outputFileTracingExcludes: {
    "/api/pacientes/fichas-duplicadas": ["./data/backups/**/*"],
  },
};

export default nextConfig;
