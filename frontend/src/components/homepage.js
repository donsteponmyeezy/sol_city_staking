import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import Nfts from "./nfts";

export default function Homepage(props) {
    const wallet = useWallet();
    if (wallet.connected) {
        return (
        <Nfts />
        )
    } else {
        return (
        <p id="wallet-connect">Please Connect Your Wallet</p>
        )
    }
}