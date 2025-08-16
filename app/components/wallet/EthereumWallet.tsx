"use client";

import { useEffect, useState } from "react";
import { mnemonicToSeed } from "bip39";
import { Wallet, HDNodeWallet, formatEther, JsonRpcProvider } from "ethers";
import { CONFIG } from "../../config";

interface EthereumAccount {
  index: number;
  path: string;
  address: string;
  privateKey: string;
  balance?: string;
  isLoading?: boolean;
  showPrivateKey?: boolean;
  transactions?: any[];
  showTransactions?: boolean;
}

interface ModernEthereumWalletProps {
  mnemonic: string;
}

const ETH_DERIVATION_PATH = "m/44'/60'/0'/0";

export function ModernEthereumWallet({ mnemonic }: ModernEthereumWalletProps) {
  const [accounts, setAccounts] = useState<EthereumAccount[]>([]);
  const [network, setNetwork] = useState<'mainnet' | 'sepolia'>('sepolia');
  const [nextIndex, setNextIndex] = useState(0);
  const [seedHex, setSeedHex] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  const getRpcUrl = () => {
    switch (network) {
      case 'mainnet':
        return CONFIG.ETHEREUM.MAINNET;
      case 'sepolia':
        return CONFIG.ETHEREUM.SEPOLIA;
      default:
        return CONFIG.ETHEREUM.SEPOLIA;
    }
  };

  const provider = new JsonRpcProvider(getRpcUrl());

  useEffect(() => {
    if (!mnemonic) {
      setAccounts([]);
      setSeedHex(null);
      setNextIndex(0);
      setError("");
      return;
    }

    const generateSeed = async () => {
      try {
        const seed = await mnemonicToSeed(mnemonic);
        setSeedHex(Buffer.from(seed).toString("hex"));
        setError("");
      } catch (err) {
        setError("Failed to generate seed from mnemonic");
        console.error(err);
      }
    };

    generateSeed();
  }, [mnemonic]);

  const deriveAccount = (index: number): EthereumAccount | null => {
    if (!seedHex) return null;

    try {
      const root = HDNodeWallet.fromSeed("0x" + seedHex);
      const path = `${ETH_DERIVATION_PATH}/${index}`;
      const child = root.derivePath(path);
      const wallet = new Wallet(child.privateKey, provider);

      return {
        index,
        path,
        address: wallet.address,
        privateKey: wallet.privateKey,
      };
    } catch (error) {
      console.error('Failed to derive account:', error);
      return null;
    }
  };

  const addAccount = () => {
    const account = deriveAccount(nextIndex);
    if (account) {
      setAccounts(prev => [...prev, account]);
      setNextIndex(prev => prev + 1);
    }
  };

  const removeAccount = (address: string) => {
    setAccounts(prev => prev.filter(acc => acc.address !== address));
    if (accounts.length === 1) {
      setNextIndex(0);
    }
  };

  const fetchBalance = async (address: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.address === address 
        ? { ...acc, isLoading: true }
        : acc
    ));

    try {
      const balance = await provider.getBalance(address);
      const ethBalance = formatEther(balance);
      
      setAccounts(prev => prev.map(acc => 
        acc.address === address 
          ? { ...acc, balance: parseFloat(ethBalance).toFixed(6), isLoading: false }
          : acc
      ));
    } catch (error) {
      console.error('Failed to fetch balance:', error);
      setAccounts(prev => prev.map(acc => 
        acc.address === address 
          ? { ...acc, balance: 'Error', isLoading: false }
          : acc
      ));
    }
  };

  const fetchTransactions = async (address: string) => {
    try {
      // Note: This is a simplified implementation
      // In a real app, you'd use a service like Etherscan API or Moralis
      const latestBlock = await provider.getBlockNumber();
      const transactions: any[] = [];
      
      // Check last 10 blocks for transactions (simplified)
      for (let i = 0; i < 10 && i < latestBlock; i++) {
        try {
          const block = await provider.getBlock(latestBlock - i, true);
          if (block && block.transactions) {
            const relevantTxs = block.transactions.filter((tx: any) => 
              tx.to === address || tx.from === address
            );
            transactions.push(...relevantTxs.slice(0, 5)); // Limit to 5 per block
          }
        } catch (blockError) {
          console.warn('Error fetching block:', blockError);
        }
      }

      setAccounts(prev => prev.map(acc => 
        acc.address === address 
          ? { ...acc, transactions: transactions.slice(0, 10) }
          : acc
      ));
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      setAccounts(prev => prev.map(acc => 
        acc.address === address 
          ? { ...acc, transactions: [] }
          : acc
      ));
    }
  };

  const togglePrivateKey = (address: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.address === address 
        ? { ...acc, showPrivateKey: !acc.showPrivateKey }
        : acc
    ));
  };

  const toggleTransactions = (address: string) => {
    setAccounts(prev => prev.map(acc => {
      if (acc.address === address) {
        const newShowTransactions = !acc.showTransactions;
        if (newShowTransactions && !acc.transactions) {
          fetchTransactions(address);
        }
        return { ...acc, showTransactions: newShowTransactions };
      }
      return acc;
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const clearAllAccounts = () => {
    setAccounts([]);
    setNextIndex(0);
  };

  return (
    <div className="wallet-card">
      <div className="card-header">
        <div className="card-title">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" stroke="currentColor" strokeWidth="2" fill="none"/>
            <polygon points="12,8 18,11.5 18,16.5 12,20 6,16.5 6,11.5" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
          Ethereum Wallet
          <div className="network-selector">
            <select 
              value={network} 
              onChange={(e) => setNetwork(e.target.value as 'mainnet' | 'sepolia')}
              className="network-select"
            >
              <option value="sepolia">Sepolia Testnet</option>
              <option value="mainnet">Mainnet</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-primary btn-sm" 
            onClick={addAccount}
            disabled={!mnemonic}
          >
            Add Account
          </button>
          {accounts.length > 0 && (
            <button 
              className="btn btn-danger btn-sm" 
              onClick={clearAllAccounts}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginBottom: '16px' }}>
        <span className="mono">Base Path: {ETH_DERIVATION_PATH}/&lt;index&gt;</span>
        {network === 'sepolia' && (
          <span style={{ marginLeft: '12px', color: 'var(--warning)' }}>
            ⚠ Testnet
          </span>
        )}
        {network === 'mainnet' && (
          <span style={{ marginLeft: '12px', color: 'var(--success)' }}>
            ✓ Mainnet
          </span>
        )}
      </div>

      {error && (
        <div style={{ color: 'var(--error)', fontSize: '14px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div className="account-list">
        {accounts.map((account) => (
          <div key={account.address} className="account-item">
            <div className="account-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="account-index">#{account.index}</span>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                  {account.path}
                </span>
              </div>
              {account.balance && (
                <div className="account-balance">
                  {account.balance} ETH
                </div>
              )}
            </div>

            <div className="account-address">
              {account.address}
            </div>

            <div className="account-actions">
              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => copyToClipboard(account.address)}
              >
                Copy Address
              </button>
              
              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => fetchBalance(account.address)}
                disabled={account.isLoading}
              >
                {account.isLoading ? 'Loading...' : 'Get Balance'}
              </button>

              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => togglePrivateKey(account.address)}
              >
                {account.showPrivateKey ? 'Hide' : 'Show'} Private Key
              </button>

              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => toggleTransactions(account.address)}
              >
                {account.showTransactions ? 'Hide' : 'Show'} Transactions
              </button>

              <button 
                className="btn btn-danger btn-sm" 
                onClick={() => removeAccount(account.address)}
              >
                Remove
              </button>
            </div>

            {account.showPrivateKey && (
              <div className="account-details">
                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                  Private Key:
                </div>
                <div className="private-key">
                  {account.privateKey}
                </div>
              </div>
            )}

            {account.showTransactions && (
              <div className="account-details">
                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                  Recent Transactions:
                </div>
                {account.transactions && account.transactions.length > 0 ? (
                  <div className="transaction-list">
                    {account.transactions.map((tx, index) => (
                      <div key={index} className="transaction-item">
                        <div className="tx-hash">
                          {tx.hash?.slice(0, 10)}...{tx.hash?.slice(-8)}
                        </div>
                        <div className="tx-status">
                          Block #{tx.blockNumber}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>
                    No recent transactions found
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {accounts.length === 0 && mnemonic && (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3, marginBottom: '16px' }}>
              <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
            <p>No Ethereum accounts yet</p>
            <p style={{ fontSize: '12px', marginTop: '4px' }}>Click "Add Account" to create your first wallet</p>
          </div>
        )}

        {!mnemonic && (
          <div className="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3, marginBottom: '16px' }}>
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
              <circle cx="12" cy="16" r="1" fill="currentColor"/>
              <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p>Generate or import a recovery phrase to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
