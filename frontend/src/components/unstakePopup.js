import { useWallet } from "@solana/wallet-adapter-react";
import React from "react";
import bs58 from 'bs58';

export default function UnstakePopup(props) {
    //props .index .timestamp .img .mint
    const { signMessage, publicKey } = useWallet();

    async function unstake(event) {
        event.preventDefault();
        const message = new TextEncoder().encode(publicKey.toString() + ' unstakes ' + props.mint);
        const signature = await signMessage(message);

        // const response = await fetch('https://stake.solcitypoker.com/api/nfts/unstake', {
            const response = await fetch('http://localhost:3005/api/nfts/unstake', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                wallet: publicKey.toString(),
                mint: props.mint,
                link: props.link,
                signature: bs58.encode(signature)
            })
        });

        if (!response.ok) {
            throw 'Error Processing Request';
        }
        const result = await response.json();
        props.setNfts(props.nfts.map((ele, index) => {
            if (index === props.index) return result.nft;
            else return ele;
        }));
        props.close(0);
        console.log(result.message);
    }


    async function redeem(event) {
        event.preventDefault();
        const message = new TextEncoder().encode(publicKey.toString() + ' redeems ' + props.mint);
        const signature = await signMessage(message);

        // const response = await fetch('https://stake.solcitypoker.com/api/nfts/redeem', {
            const response = await fetch('http://localhost:3005/api/nfts/redeem', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                wallet: publicKey.toString(),
                mint: props.mint,
                signature: bs58.encode(signature)
            })
        });
        if (!response.ok) {
            throw 'Error Processing Request';
        }
        const result = await response.json();
        props.setNfts(props.nfts.map((ele, index) => {
            if (index === props.index) {
                ele.tokens = 0;
                return ele;
            } 
            else return ele;
        }));
        props.close(0);
        console.log(result.message);
    }

    return (
        <div id="popup">
            <div id="overlay2">
                <img src={props.link} alt="solpunk" />
                <button onClick={(e) => unstake(e)}>Confirm Unstake</button>
                <button onClick={(e) => redeem(e)}>Redeem</button>
                <button onClick={(e) => {
                    e.preventDefault();
                    props.close(0)
                }}>Cancel</button>
            </div>
        </div>
    )
}

