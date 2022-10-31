import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from 'bs58';

export default function UnstakeAll(props) {
    const { publicKey, signMessage } = useWallet();
    const wallet = useWallet();

    async function handleUnstakeAll(event) {
        event.preventDefault();
        try {
            const stakedNfts = props.nfts.filter((ele) => ele.staked === true);
            const message = new TextEncoder().encode(wallet.publicKey.toString() + ' unstakes all');
            const signature = await signMessage(message);
            console.log('tried unstaking all');
            const response = await fetch('https://stake.solcitypoker.com/api/nfts/unstakeAll', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    wallet: publicKey.toString(),
                    nfts: stakedNfts,
                    signature: bs58.encode(signature)
                })
            });
            if (!response.ok) {
                throw 'Error Processing Request'
            }

            const res = await response.json();
            props.setNfts(props.nfts.map((ele) => {
                const check = res.nfts.find(value => value.mint === ele.mint); 
                if(check) {
                    return check;
                } else {
                    return ele;
                }
            }));
            console.log(res.message);
        } catch (e) {
            console.log(e)
        }
    }

    return (
        <button id="Unstake All" disabled={props.nfts.length > 0 ? false : true}
            onClick={(e) => handleUnstakeAll(e)}
        >Unstake All</button>
    )
}