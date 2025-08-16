"use client";

import { useState } from "react";
import { generateMnemonic, validateMnemonic } from "bip39";
import { SeedPhraseManager } from "./components/SeedPhraseManager";
import { SolanaWallet } from "./components/wallet/SolanaWallet";
import { ModernEthereumWallet } from "./components/wallet/EthereumWallet";

export default function Home() {
  const [mnemonic, setMnemonic] = useState("");
  const [error, setError] = useState("");

  const handleCreateSeed = () => {
    try {
      const newMnemonic = generateMnemonic();
      setMnemonic(newMnemonic);
      setError("");
    } catch (err) {
      setError("Failed to generate recovery phrase");
      console.error(err);
    }
  };

  const handleImportSeed = (seedPhrase: string) => {
    const phrase = seedPhrase.trim().toLowerCase();

    if (!phrase) {
      setError("Please enter a recovery phrase");
      return;
    }

    if (!validateMnemonic(phrase)) {
      setError("Invalid recovery phrase. Please check and try again.");
      return;
    }

    setMnemonic(phrase);
    setError("");
  };

  const handleClearSeed = () => {
    setMnemonic("");
    setError("");
  };

  return (

    <div className="wallet-container">
      <div className="main-content">
        <header className="wallet-header">
          <div className="wallet-logo">
            <div className="logo-icon">₿</div>
            <div className="logo-text">Nexus Wallet</div>
          </div>
        </header>

        <SeedPhraseManager
          mnemonic={mnemonic}
          onCreateSeed={handleCreateSeed}
          onImportSeed={handleImportSeed}
          onClearSeed={handleClearSeed}
          error={error}
        />

        <div className="wallet-grid">
          <SolanaWallet mnemonic={mnemonic} />
          <ModernEthereumWallet mnemonic={mnemonic} />
        </div>

        <footer style={{
          textAlign: 'center',
          marginTop: '48px',
          paddingTop: '24px',
          borderTop: '1px solid var(--border-primary)',
          color: 'var(--text-tertiary)',
          fontSize: '14px'
        }}>
          <p>Nexus Wallet - Professional HD Multi-Chain Wallet</p>
          <p style={{ fontSize: '12px', marginTop: '8px', opacity: 0.7 }}>
            Demo Environment - Do not use with real funds
          </p>
        </footer>
      </div>
    </div>
  );
}