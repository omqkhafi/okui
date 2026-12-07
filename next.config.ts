// SPDX-License-Identifier: Apache-2.0
import type { NextConfig } from "next";

const config: NextConfig = {
  // Next.js would otherwise write its own blocks into AGENTS.md on every dev/build run.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
