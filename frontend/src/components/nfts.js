import React, { useState, useEffect } from "react";
import { getAssociatedTokenAddress } from '@solana/spl-token'
import { Metaplex } from "@metaplex-foundation/js";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import './multi';
import UnstakePopup from './unstakePopup';
import solpunktoken from '../assets/Heads.PNG';
import { allStake, redeemAll, unstakeAll } from "./multi";
import bs58 from 'bs58';

export default function Nfts() {
    const wallet = useWallet();
    if (wallet.connected) {
        return <Walletconnected />;
    } else return null
}

function Walletconnected() {
    const wallet = useWallet();
    const { signMessage } = useWallet();
    const [nfts, setNfts] = useState(null);
    const [staked, setStaked] = useState(null);
    const { connection } = useConnection();
    const [timestamp, setTimestamp] = useState(null);
    const [seen, setSeen] = useState(0);
    let list = null;

    if (nfts !== null) {
        list = nfts.map((nft, index) => {
            for (const ele of staked) {
                if (ele.mint === nft[1].toString()) {

                    let difftime = (timestamp - ele.time) / 1000;
                    let timeholder = difftime;
                    let days = Math.floor(timeholder / 60 / 60 / 24);
                    timeholder -= days  * 60 * 60 * 24;
                    let hours = Math.floor(timeholder / 60 / 60);
                    timeholder -= hours * 60 * 60;
                    let minutes = Math.floor(timeholder / 60);
                    let seconds = Math.floor(difftime % 60);
                    return (
                        <div className="card" key={index}>
                            <img src={nft[0]} alt="solpunk" />
                            <button className="steak" id={index} onClick={(event) => {
                                event.preventDefault();
                                setSeen(index + 1);
                            }
                            }>Unstake</button>
                            <p className="border" id={ele.time}>{days + " : " + hours + " : " + minutes + " : " + seconds} </p>
                            <p className="border" id={nft[1].toString()}>{ele.tokens + " tokens earned"}<img id="tokenimg" src={solpunktoken} alt="the token of solpunks" /></p>
                            {seen === index + 1 ? <UnstakePopup index={index} time={ele.time} img={nft[0]} mint={nft[1]} close={setSeen} /> : null}
                        </div>
                    )
                }
            }

            return (
                <div className="card" key={index}>
                    <img src={nft[0]} alt="solpunk" />
                    <button className="steak" id={index} onClick={(event) => {
                        stake(event, nft[1], wallet.publicKey)
                        document.getElementById(index).disabled = true;
                        document.getElementById(index).innerText = "Staked!";                       
                    }}>Stake</button>
                </div>
            )
        })
    }


    useEffect(() => {
        async function fetchStake() {
            let address = wallet.publicKey.toString();
            let res = await fetch(`https://staking.junglejuice.art/api/nfts/mypunks/${address}`);
            res = await res.json();
            console.log(res);
            setStaked(res);
        }

        async function fetchNfts() {
            let datastore = [];
            const metaplex = Metaplex.make(connection);
            let myNfts = await metaplex.nfts().findAllByOwner(wallet.publicKey).run();
            const punks = myNfts.filter(ele => ele.symbol === 'JJ');
            for (const nft of punks) {
                let data = await metaplex.nfts().loadNft(nft).run();
                datastore.push([data.json.image, data.mintAddress])
            };

            setNfts(datastore);
        }

       fetchStake();
        fetchNfts();
    }, [wallet, connection])

    useEffect(() => {
        const interval = setInterval(() => {
            setTimestamp(Date.now());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

async function stake(event, tokenAddress, walletAddress) {
    event.preventDefault();
    console.log(tokenAddress.toString());
    console.log(walletAddress.toString());
    const message = new TextEncoder().encode(walletAddress.toString() + ' stakes ' + tokenAddress.toString());
    const signature = await signMessage(message);
    const tokenacc = await getAssociatedTokenAddress(tokenAddress, walletAddress);
    const data = {
        wallet: walletAddress.toString(),
        mint: tokenAddress.toString(),
        tokenacc: tokenacc.toString(),
        signature: bs58.encode(signature)
    }
    const response = await fetch('https://staking.junglejuice.art/api/nfts/stake', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    console.log(response);
}
    return (
        <div className="container-column">
           <div className="buttons" style={{ zIndex: '5'}}>
                <button id="Unstake All" onClick={async (event) => {
                    event.preventDefault();
                    const message = new TextEncoder().encode(wallet.publicKey.toString() + ' unstakes all');
                    const signature = await signMessage(message);
                    console.log('tried unstaking all');
                    unstakeAll(staked, wallet.publicKey, signature);
                }}>Unstake All</button>
                <button id="Stake All" onClick={async (event) => {
                    event.preventDefault();
                    const message = new TextEncoder().encode(wallet.publicKey.toString() + ' stakes all');
                    const signature = await signMessage(message);
                    console.log('tried staking all');
                    allStake(nfts, wallet.publicKey, signature);
                }}>Stake All</button>
                <button id="Redeem All" onClick={async (event) => {
                    event.preventDefault();
                    const message = new TextEncoder().encode(wallet.publicKey.toString() + ' redeems all');
                    const signature = await signMessage(message);
                    console.log('tried redeeming all');
                    redeemAll(staked, wallet.publicKey, signature)
                }}>Redeem All</button>
            </div> 
            <div className="grid">
               
                {list}
            </div>
        </div>
    )
}