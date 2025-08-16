# Nexus Wallet

A multi-chain HD wallet for Solana and Ethereum.

## Features

- Generate multiple accounts from a single seed phrase
- Support for Solana (with Helius) and Ethereum
- Real-time balance checking and transaction history
- Secure client-side operations

## Setup

```bash
git clone https://github.com/akashwarrior/wallet.git
cd wallet
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Optional:** Add Helius API key in `.env.local`:
```
NEXT_PUBLIC_HELIUS_API_KEY=your_key
```

## Usage

1. **Generate Seed**: Click "New Seed" or import existing
2. **Add Accounts**: Click "Add" for Solana/Ethereum wallets  
3. **Check Balances**: Use "Bal" or "Balances" buttons
4. **View Tokens/Transactions**: Use "Tokens" and "Tx" (Solana only)

## Tech Stack

- Next.js 15 + TypeScript
- Solana Web3.js + Helius SDK
- Ethers.js for Ethereum
- BIP39/BIP44 for HD derivation

## Security Warning

⚠️ **Demo only - Don't use with real funds**
