"use client";

import { useEffect, useState } from "react";
import { mnemonicToSeed } from "bip39";
import { derivePath } from "ed25519-hd-key";
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";
import { getHeliusRpcUrl } from "../../config";

interface SolanaAccount {
    index: number;
    path: string;
    publicKey: string;
    secretKey: string;
    balance?: string;
    isLoading?: boolean;
    showPrivateKey?: boolean;
    transactions?: any[];
    showTransactions?: boolean;
}

interface ModernSolanaWalletProps {
    mnemonic: string;
}

const SOL_DERIVATION_PATH = "m/44'/501'";

export function SolanaWallet({ mnemonic }: ModernSolanaWalletProps) {
    const [accounts, setAccounts] = useState<SolanaAccount[]>([]);
    const [network, setNetwork] = useState<'mainnet' | 'devnet'>('devnet');
    const [nextIndex, setNextIndex] = useState(0);
    const [seedBuffer, setSeedBuffer] = useState<Buffer | null>(null);

    const connection = new Connection(getHeliusRpcUrl(network), { commitment: 'confirmed' });

    useEffect(() => {
        if (!mnemonic) {
            setAccounts([]);
            setSeedBuffer(null);
            setNextIndex(0);
            return;
        }

        const generateSeed = async () => {
            const seed = await mnemonicToSeed(mnemonic);
            setSeedBuffer(seed);
        };

        generateSeed();
    }, [mnemonic]);

    const deriveAccount = (index: number): SolanaAccount | null => {
        if (!seedBuffer) return null;

        const path = `${SOL_DERIVATION_PATH}/${index}'/0'`;

        try {
            const { key } = derivePath(path, seedBuffer.toString('hex'));
            const naclKeyPair = nacl.sign.keyPair.fromSeed(key);
            const keypair = Keypair.fromSecretKey(naclKeyPair.secretKey);

            return {
                index,
                path,
                publicKey: keypair.publicKey.toBase58(),
                secretKey: Buffer.from(keypair.secretKey).toString('hex'),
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

    const removeAccount = (publicKey: string) => {
        setAccounts(prev => prev.filter(acc => acc.publicKey !== publicKey));
        if (accounts.length === 1) {
            setNextIndex(0);
        }
    };

    const fetchBalance = async (publicKey: string) => {
        setAccounts(prev => prev.map(acc =>
            acc.publicKey === publicKey
                ? { ...acc, isLoading: true }
                : acc
        ));

        try {
            const balance = await connection.getBalance(new PublicKey(publicKey));
            const solBalance = (balance / LAMPORTS_PER_SOL).toFixed(6);

            setAccounts(prev => prev.map(acc =>
                acc.publicKey === publicKey
                    ? { ...acc, balance: solBalance, isLoading: false }
                    : acc
            ));
        } catch (error) {
            console.error('Failed to fetch balance:', error);
            setAccounts(prev => prev.map(acc =>
                acc.publicKey === publicKey
                    ? { ...acc, balance: 'Error', isLoading: false }
                    : acc
            ));
        }
    };

    const fetchTransactions = async (publicKey: string) => {
        try {
            const signatures = await connection.getSignaturesForAddress(
                new PublicKey(publicKey),
                { limit: 10 }
            );

            setAccounts(prev => prev.map(acc =>
                acc.publicKey === publicKey
                    ? { ...acc, transactions: signatures }
                    : acc
            ));
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        }
    };

    const togglePrivateKey = (publicKey: string) => {
        setAccounts(prev => prev.map(acc =>
            acc.publicKey === publicKey
                ? { ...acc, showPrivateKey: !acc.showPrivateKey }
                : acc
        ));
    };

    const toggleTransactions = (publicKey: string) => {
        setAccounts(prev => prev.map(acc => {
            if (acc.publicKey === publicKey) {
                const newShowTransactions = !acc.showTransactions;
                if (newShowTransactions && !acc.transactions) {
                    fetchTransactions(publicKey);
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
                        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
                        <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    Solana Wallet
                    <div className="network-selector">
                        <select
                            value={network}
                            onChange={(e) => setNetwork(e.target.value as 'mainnet' | 'devnet')}
                            className="network-select"
                        >
                            <option value="devnet">Devnet</option>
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
                <span className="mono">Base Path: {SOL_DERIVATION_PATH}/&lt;index&gt;'/0'</span>
                {network === 'devnet' && (
                    <span style={{ marginLeft: '12px', color: 'var(--success)' }}>
                        ✓ Helius Enhanced RPC
                    </span>
                )}
            </div>

            <div className="account-list">
                {accounts.map((account) => (
                    <div key={account.publicKey} className="account-item">
                        <div className="account-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className="account-index">#{account.index}</span>
                                <span className="mono" style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                                    {account.path}
                                </span>
                            </div>
                            {account.balance && (
                                <div className="account-balance">
                                    {account.balance} SOL
                                </div>
                            )}
                        </div>

                        <div className="account-address">
                            {account.publicKey}
                        </div>

                        <div className="account-actions">
                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => copyToClipboard(account.publicKey)}
                            >
                                Copy Address
                            </button>

                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => fetchBalance(account.publicKey)}
                                disabled={account.isLoading}
                            >
                                {account.isLoading ? 'Loading...' : 'Get Balance'}
                            </button>

                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => togglePrivateKey(account.publicKey)}
                            >
                                {account.showPrivateKey ? 'Hide' : 'Show'} Private Key
                            </button>

                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => toggleTransactions(account.publicKey)}
                            >
                                {account.showTransactions ? 'Hide' : 'Show'} Transactions
                            </button>

                            <button
                                className="btn btn-danger btn-sm"
                                onClick={() => removeAccount(account.publicKey)}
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
                                    {account.secretKey}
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
                                                    {tx.signature.slice(0, 8)}...{tx.signature.slice(-8)}
                                                </div>
                                                <div className="tx-status">
                                                    {tx.confirmationStatus}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>
                                        No transactions found
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}

                {accounts.length === 0 && mnemonic && (
                    <div className="empty-state">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3, marginBottom: '16px' }}>
                            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p>No Solana accounts yet</p>
                        <p style={{ fontSize: '12px', marginTop: '4px' }}>Click "Add Account" to create your first wallet</p>
                    </div>
                )}

                {!mnemonic && (
                    <div className="empty-state">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3, marginBottom: '16px' }}>
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" />
                            <circle cx="12" cy="16" r="1" fill="currentColor" />
                            <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p>Generate or import a recovery phrase to get started</p>
                    </div>
                )}
            </div>
        </div>
    );
}
