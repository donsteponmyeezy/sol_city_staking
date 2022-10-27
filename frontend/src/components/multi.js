import { getAssociatedTokenAddress } from '@solana/spl-token';
import bs58 from 'bs58';

export async function unstakeAll(nfts, walletAddress, signature) {
    let arrayStore = [];
   for (const nft of nfts) {
    arrayStore.push(nft[1]);
   }

    const data = {
        wallet: walletAddress,
        nfts: arrayStore,
        signature: bs58.encode(signature)
    }

    let response = await fetch('https://staking.junglejuice.art/api/nfts/unstakeAll', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    console.log(response);
}


export async function redeemAll(nfts, walletAddress, signature) {
    let arrayStore = [];
    for (const nft of nfts) {
     arrayStore.push(nft.mint);
    }
 
     const data = {
         wallet: walletAddress,
         nfts: arrayStore,
         signature: bs58.encode(signature)
     }

    let response = await fetch('https://staking.junglejuice.art/api/nfts/redeemAll', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    });
    console.log(response);
}

export async function allStake(nfts, walletAddress, signature) {
    let data = [];
    for (const nft of nfts) {
        const tokenacc = await getAssociatedTokenAddress(nft[1], walletAddress);
     data.push({wallet: walletAddress, mint: nft[1], tokenacc: tokenacc.toString()});
    }
    
    let response = await fetch('https://staking.junglejuice.art/api/nfts/stakeAll', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({data: data,
        wallet: walletAddress.toString(),
        signature: bs58.encode(signature)})
    });
    console.log(response);
}

