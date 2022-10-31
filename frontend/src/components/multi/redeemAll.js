import React from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import bs58 from 'bs58';

export default function RedeemAll(props) {
    const { publicKey, signMessage } = useWallet();
    const wallet = useWallet();

    async function handleRedeemAll(event) {
        event.preventDefault();
        try {

            const earnedNfts = props.nfts.filter((ele) => ele.tokens > 0);
            const message = new TextEncoder().encode(wallet.publicKey.toString() + ' redeems all');
            const signature = await signMessage(message);
            console.log('tried redeeming all');

            const response = await fetch('https://stake.solcitypoker.com/api/nfts/redeemAll', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    wallet: publicKey.toString(),
                    nfts: earnedNfts,
                    signature: bs58.encode(signature)
                })
            });

            if (!response.ok) {
                throw 'Error Processing Request';
            }

            const res = await response.json();
            props.setNfts(props.nfts.map((ele) => {
                if (earnedNfts.some(value => value.mint === ele.mint)) {
                    ele.tokens = 0;
                    return ele
                } else return ele
            }));
            console.log(res.message)
        } catch (e) {
            console.log(e)
        }
    }

    return (
        <button id="Redeem All" disabled={props.nfts.length > 0 ? false : true}
            onClick={(e) => handleRedeemAll(e)}
        >Redeem All</button>
    )
}