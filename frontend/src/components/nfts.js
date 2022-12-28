import React, { useState, useEffect } from "react";
import { getAssociatedTokenAddress } from '@solana/spl-token'
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import UnstakePopup from './unstakePopup';
import haytoken from '../assets/hay-token.png';
import UnstakeAll from "./multi/unstakeAll";
import StakeAll from "./multi/stakeAll";
import RedeemAll from "./multi/redeemAll";
import timer from "./timer";
import bs58 from 'bs58';

export default function Nfts() {
    const wallet = useWallet();
    const { publicKey, signMessage } = useWallet();
    const [nfts, setNfts] = useState([]);
    const { connection } = useConnection();
    const [timestamp, setTimestamp] = useState(null);
    const [seen, setSeen] = useState(0);
    const [staked, setStaked] = useState(null);

    useEffect(() => {
        async function fetchNfts() {
            try {
                const dataFetch = await fetch('https://stake.solcitypoker.com/api/nfts/mynfts', {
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
                setStaked(+(res.staked));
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

    async function stake(event, tokenAddress, indexHolder) {
        event.preventDefault();
        try {
            const message = new TextEncoder().encode(publicKey.toString() + ' stakes ' + tokenAddress);
            const signature = await signMessage(message);
            const tokenacc = await getAssociatedTokenAddress(new PublicKey(tokenAddress), publicKey);

            const data = {
                wallet: publicKey.toString(),
                mint: tokenAddress,
                tokenAccount: tokenacc.toString(),
                signature: bs58.encode(signature)
            }
            const response = await fetch('https://stake.solcitypoker.com/api/nfts/stake', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw 'Error Processing Request';
            }

            const result = await response.json();
            setNfts(nfts.map((ele, index) => {
                if (index === indexHolder) return result.nft;
                else return ele;
            }))
        } catch (e) {
            console.log(e);
            //setWords
        }
    }


    return (
        <div className="container-column">
            <div className="buttons" style={{ zIndex: '5' }}>
                <UnstakeAll nfts={nfts} setNfts={setNfts} />
                <StakeAll nfts={nfts} setNfts={setNfts} />
                <RedeemAll nfts={nfts} setNfts={setNfts} />
            </div>
            {staked ? <div id="progress-status">
                <div id="progress-bar" className="btn-grad" style={{ width: (staked / 7777 * 100) + '%'}}>
                    <div>{staked.toPrecision(4)}/7777 Staked </div>
                </div>
            </div>
                : null}
            <h2 id="advisory">Please be advised, $HAY is only claimable once your NFT has been staked for at least 24h.</h2>
            <div className="grid">
                {nfts ? nfts.map((nft, index) => {

                    if (nft.staked) {
                        const timeHolder = timer((timestamp - nft.time) / 1000);
                        //tokens earned are based off per hour with 15 tokens / 24 hours = 0.625 per hour
                        const earned = nft.tokens + (+(timeHolder.hours) * 0.625);
                        return (
                            <div className="card" key={index}>
                                <img src={nft.link} alt="donke" />

                                <button className="steak" id={index} onClick={(event) => {
                                    event.preventDefault();
                                    setSeen(index + 1);
                                }
                                }>Unstake</button>

                                <p className="border" > {timeHolder.days + " : " + timeHolder.hours + " : " + timeHolder.minutes + " : " + timeHolder.seconds} </p>
                                <p className="border" > {earned + " tokens earned"} <img id="tokenimg" src={haytoken} alt="the token of hay" /> </p>
                                {seen === index + 1 ? <UnstakePopup index={index} link={nft.link} mint={nft.mint} nfts={nfts} setNfts={setNfts} close={setSeen} /> : null}
                            </div>
                        )
                    } else {

                        return (
                            <div className="card" key={index}>
                                <img src={nft.link} alt="donke" />
                                <button className="steak" id={index}
                                    onClick={(event) => { stake(event, nft.mint, index) }}>Stake</button>
                            </div>
                        )
                    }
                }
                ) : null}
            </div>
        </div>
    )
}