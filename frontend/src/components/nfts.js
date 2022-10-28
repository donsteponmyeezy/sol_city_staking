import React, { useState, useEffect } from "react";
import { getAssociatedTokenAddress } from '@solana/spl-token'
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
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
    const { publicKey, signMessage } = useWallet();
    const [nfts, setNfts] = useState(null);
    const [staked, setStaked] = useState(null);
    const { connection } = useConnection();
    const [timestamp, setTimestamp] = useState(null);
    const [seen, setSeen] = useState(0);

    useEffect(() => {
        async function fetchNfts() {
            try {
                const dataFetch = await fetch('http://localhost:3001/api/nfts/mynfts', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ wallet: publicKey.toString() })
                });
                if (!dataFetch.ok) {
                    throw 'Error Processing Request'
                }

               const res = await dataFetch.json();
                if (!res.status) {
                    //setWords no nfts
                }
                setNfts(res.nfts);
            } catch (e) {
                console.log(e)
            }
        }
        fetchNfts();
    }, [wallet, connection])

    useEffect(() => {
        const interval = setInterval(() => {
            setTimestamp(Date.now());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    async function stake(event, tokenAddress) {
        event.preventDefault();
        console.log(tokenAddress.toString());
        const message = new TextEncoder().encode(publicKey.toString() + ' stakes ' + tokenAddress);
        const signature = await signMessage(message);
        const tokenacc = await getAssociatedTokenAddress(new PublicKey(tokenAddress), publicKey);
        const data = {
            wallet: publicKey.toString(),
            mint: tokenAddress,
            tokenacc: tokenacc.toString(),
            signature: bs58.encode(signature)
        }
        const response = await fetch('http://localhost:3001/api/nfts/stake', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        }).then(result => result.json())
        console.log(response);
    }


    return (
        <div className="container-column">
            <div className="buttons" style={{ zIndex: '5' }}>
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
                {nfts ? nfts.map((nft, index) => {

                    if (nft.staked) {
                        let difftime = (timestamp - nft.time) / 1000;
                        let timeholder = difftime;
                        let days = Math.floor(timeholder / 60 / 60 / 24);
                        timeholder -= days * 60 * 60 * 24;
                        let hours = Math.floor(timeholder / 60 / 60);
                        timeholder -= hours * 60 * 60;
                        let minutes = Math.floor(timeholder / 60);
                        let seconds = Math.floor(difftime % 60);

                        return (
                            <div className="card" key={index}>
                                <img src={nft.link} alt="donke" />
                                <button className="steak" id={index} onClick={(event) => {
                                    event.preventDefault();
                                    setSeen(index + 1);
                                }
                                }>Unstake</button>
                                <p className="border" id={nft.time}>{days + " : " + hours + " : " + minutes + " : " + seconds} </p>
                                <p className="border" id={nft.mint}>{nft.tokens + " tokens earned"}<img id="tokenimg" src={solpunktoken} alt="the token of hay" /></p>
                                {seen === index + 1 ? <UnstakePopup index={index} time={nft.time} img={nft.link} mint={nft.mint} close={setSeen} /> : null}
                            </div>
                        )
                    } else {
                        return (
                            <div className="card" key={index}>
                                <img src={nft.link} alt="solpunk" />
                                <button className="steak" id={index} onClick={(event) => {
                                    stake(event, nft.mint)
                                    document.getElementById(index).disabled = true;
                                    document.getElementById(index).innerText = "Staked!";
                                }}>Stake</button>
                            </div>
                        )
                    }
                }
                ) : null}
            </div>
        </div>
    )
}