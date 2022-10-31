import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from 'bs58';

export default function StakeAll(props) {
    const { publicKey, signMessage } = useWallet();
    const wallet = useWallet();

    async function handleStakeAll(event) {
        event.preventDefault();
        try {
            const unstakedNfts = props.nfts.filter((ele) => ele.staked === false);
            const message = new TextEncoder().encode(wallet.publicKey.toString() + ' stakes all');
            const signature = await signMessage(message);
            console.log('tried staking all');
            const response = await fetch('https://stake.solcitypoker.com/api/nfts/stakeAll', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    wallet: publicKey.toString(),
                    nfts: unstakedNfts,
                    signature: bs58.encode(signature)
                })
            });
            if (!response.ok) {
                throw 'Error Processing Request'
            }

            const res = await response.json();
            props.setNfts(props.nfts.map((ele) => {
                const check = res.nfts.find(value => value.mint === ele.mint);
                if (check) return check;
                else return ele;
            }));

            console.log(res.message);
        } catch (e) {
            console.log(e)
        }
    }

    return (
        <button id="Stake All" disabled={props.nfts.length > 0 ? false : true}
            onClick={(e) => handleStakeAll(e)}
        >Stake All</button>
    )
}