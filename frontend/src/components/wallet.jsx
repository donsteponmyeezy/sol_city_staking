import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import React, { useMemo } from 'react';
import ReactDOM  from 'react-dom';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { SolflareWalletAdapter } from '@solana/wallet-adapter-solflare';
import { WalletModalProvider, WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Homepage from './homepage';
import { clusterApiUrl } from '@solana/web3.js';
require('@solana/wallet-adapter-react-ui/styles.css');

const Modal = () => {
    return ReactDOM.createPortal(
      <WalletMultiButton />,
      document.getElementById("wallet"))
  }

export default function Wallet () {
    const network = WalletAdapterNetwork.Mainnet;
    const endpoint = useMemo(() => clusterApiUrl(network), [network])
    const wallets = useMemo(
        () => [
            new PhantomWalletAdapter(),
            new SolflareWalletAdapter({ network }),
        ], [network]
    );
    
    return (
        <ConnectionProvider endpoint={endpoint}>
        <WalletProvider wallets={wallets} autoConnect>
            <WalletModalProvider>
            <Modal />
              <Homepage />
            </WalletModalProvider>
        </WalletProvider>
    </ConnectionProvider>
    );
}