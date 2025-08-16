"use client";

import { useState } from "react";

interface SeedPhraseProps {
  mnemonic: string;
  onCreateSeed: () => void;
  onImportSeed: (seedPhrase: string) => void;
  onClearSeed: () => void;
  error?: string;
}

export function SeedPhraseManager({ 
  mnemonic, 
  onCreateSeed, 
  onImportSeed, 
  onClearSeed, 
  error 
}: SeedPhraseProps) {
  const [importValue, setImportValue] = useState("");
  const [showMnemonic, setShowMnemonic] = useState(false);

  const handleImport = () => {
    if (importValue.trim()) {
      onImportSeed(importValue.trim());
      setImportValue("");
    }
  };

  const handleCopy = () => {
    if (mnemonic) {
      navigator.clipboard.writeText(mnemonic);
    }
  };

  const words = mnemonic ? mnemonic.split(" ") : [];

  return (
    <div className="wallet-card seed-section">
      <div className="card-header">
        <div className="card-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
            <circle cx="12" cy="16" r="1" fill="currentColor"/>
            <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Recovery Phrase
          <span className="network-badge">BIP39</span>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          {mnemonic && (
            <>
              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => setShowMnemonic(!showMnemonic)}
              >
                {showMnemonic ? 'Hide' : 'Show'}
              </button>
              <button className="btn btn-outline btn-sm" onClick={handleCopy}>
                Copy
              </button>
              <button className="btn btn-danger btn-sm" onClick={onClearSeed}>
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      <div className="seed-import">
        <input
          type="text"
          placeholder="Import existing recovery phrase..."
          value={importValue}
          onChange={(e) => setImportValue(e.target.value)}
          className="seed-input"
        />
        <button className="btn btn-secondary" onClick={handleImport}>
          Import
        </button>
        <button className="btn btn-primary" onClick={onCreateSeed}>
          Generate New
        </button>
      </div>

      {error && (
        <div style={{ color: 'var(--error)', fontSize: '14px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {mnemonic && (
        <>
          {showMnemonic ? (
            <div className="seed-phrase">
              <div className="seed-grid">
                {words.map((word, index) => (
                  <div key={index} className="seed-word">
                    <span className="word-number">{index + 1}</span>
                    {word}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ 
              color: 'var(--text-tertiary)', 
              textAlign: 'center', 
              padding: '40px 20px',
              fontSize: '14px'
            }}>
              Recovery phrase is hidden. Click "Show" to reveal.
            </div>
          )}

          <div className="seed-warning">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: '2px' }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>
              <strong>Keep your recovery phrase secure!</strong>
              <br />
              Never share it with anyone. Anyone with access to your recovery phrase can control your funds. 
              Store it safely offline and never enter it on suspicious websites.
            </div>
          </div>
        </>
      )}
    </div>
  );
}
