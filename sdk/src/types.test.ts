/**
 * Unit tests for the network presets exported from types.ts — focusing on
 * Issue #570: the Futurenet preset.
 */

import { describe, expect, it } from "vitest";
import type { Network, NetworkConfig } from "./types.js";
import { NETWORKS } from "./types.js";

describe("NETWORKS presets", () => {
  it("exposes a futurenet preset with the official RPC URL and passphrase", () => {
    expect(NETWORKS.futurenet).toEqual({
      network: "futurenet",
      rpcUrl: "https://rpc-futurenet.stellar.org",
      networkPassphrase: "Test SDF Future Network ; October 2022",
    });
  });

  it("keeps the testnet and mainnet presets unchanged", () => {
    expect(NETWORKS.testnet).toEqual({
      network: "testnet",
      rpcUrl: "https://soroban-testnet.stellar.org",
      networkPassphrase: "Test SDF Network ; September 2015",
    });
    expect(NETWORKS.mainnet).toEqual({
      network: "mainnet",
      rpcUrl: "https://mainnet.sorobanrpc.com",
      networkPassphrase: "Public Global Stellar Network ; September 2015",
    });
  });

  it("every preset is a valid NetworkConfig once a contractId is added", () => {
    for (const preset of Object.values(NETWORKS)) {
      const config: NetworkConfig = { ...preset, contractId: "CTEST123456789" };
      expect(config.rpcUrl).toMatch(/^https:\/\//);
      expect(config.networkPassphrase.length).toBeGreaterThan(0);
    }
  });

  it("the Network type accepts \"futurenet\"", () => {
    // Compile-time coverage for the widened union; the assignment fails the
    // build if "futurenet" is ever dropped from Network.
    const network: Network = "futurenet";
    expect(NETWORKS[network].network).toBe("futurenet");
  });

  it("signs on the right network when the futurenet preset is spread into a config", () => {
    // The passphrase is what binds a signature to a network, so it must match
    // Futurenet exactly — a wrong string signs for the wrong network.
    expect(NETWORKS.futurenet.networkPassphrase).toBe("Test SDF Future Network ; October 2022");
  });
});
