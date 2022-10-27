import { useWallet } from "@solana/wallet-adapter-react";
import React from "react";
import bs58 from 'bs58';

export default function UnstakePopup(props) {
    //props .index .timestamp .img .mint
    const wallet = useWallet();
    const { signMessage } = useWallet();


async function unstake(event, tokenAddress, walletAddress) {
    event.preventDefault();
    console.log(tokenAddress);
    console.log(walletAddress);
    const message = new TextEncoder().encode(walletAddress + ' unstakes ' + tokenAddress);
    const signature = await signMessage(message);

    const data = {
        wallet: walletAddress,
        mint: tokenAddress,
        signature: bs58.encode(signature)
    }

    let response = await fetch('https://staking.junglejuice.art/api/nfts/unstake', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    console.log(response);
}


async function redeem(event, tokenAddress, walletAddress) {
    event.preventDefault();
    console.log(tokenAddress);
    console.log(walletAddress);
    const message = new TextEncoder().encode(walletAddress + ' redeems ' + tokenAddress);
    const signature = await signMessage(message);

    const data = {
        wallet: walletAddress,
        mint: tokenAddress,
        signature: bs58.encode(signature)
    }

    let response = await fetch('https://staking.junglejuice.art/api/nfts/redeem', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    console.log(response);
}

          return (
   <div id="popup">
     <div id="overlay2">
     <img src={props.img} alt="solpunk" />
     <button onClick={(e) => {
        unstake(e, props.mint, wallet.publicKey.toString());
        document.getElementById(props.index).disabled= true;
        document.getElementById(props.index).innerText = "Unstaked!";
        document.getElementById(props.time).style.display='none';
       props.close(0);
     }}>Confirm Unstake</button>

     <button onClick={(e) => {
        redeem(e, props.mint, wallet.publicKey.toString());
        document.getElementById(props.mint).innerText = "0 tokens earned";
        props.close(0);
     }}>Redeem</button>

     <button onClick={(e) => {
        e.preventDefault();
        props.close(0)
     }}>Cancel</button>
     </div>
   </div>
  )
}

