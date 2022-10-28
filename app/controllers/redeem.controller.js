const db = require("../modals");
const Users = db.users;
const { createAssociatedTokenAccountInstruction, createTransferInstruction, TOKEN_PROGRAM_ID } = require("@solana/spl-token");
const web3 = require('@solana/web3.js');
const pear = require('../config/id.json');
const walletKeyPair = web3.Keypair.fromSecretKey(new Uint8Array(pear));
const SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID = new web3.PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL');


exports.sendToken = async function (userWallet, amount) {
    const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
    const mintPublicKey = new web3.PublicKey('8pakwRrkBqcTAYKEwZPUNKvc2K5h3ygL22eZrWCyDEKu');
    const destPublicKey = new web3.PublicKey(userWallet);
    const fromTokenAccount = new web3.PublicKey('5k2pa1PBKM6ZFgQtJLNKD2CxYyc9GumV7ZY2x2T5upAv');

    //web3.clusterApiUrl('mainnet-beta')

    try {
        //check if user has a token account already
        const destTokenAccounts = await connection.getParsedTokenAccountsByOwner(destPublicKey, { programId: TOKEN_PROGRAM_ID });
        const destTokenAccount = destTokenAccounts.value.find((ele) => ele.account.data.parsed.info.mint === '8pakwRrkBqcTAYKEwZPUNKvc2K5h3ygL22eZrWCyDEKu');
        let transaction = new web3.Transaction();
        //if yes transfer the token
        if (destTokenAccount) {
            transaction.add(
                createTransferInstruction(
                    fromTokenAccount,
                    destTokenAccount.pubkey,
                    walletKeyPair.publicKey,
                    amount * 1000000000,
                    [],
                    TOKEN_PROGRAM_ID
                ));
            //if not create the account and send the token
        } else {
            const [destination] = await web3.PublicKey.findProgramAddress(
                [
                    destPublicKey.toBuffer(),
                    TOKEN_PROGRAM_ID.toBuffer(),
                    mintPublicKey.toBuffer(),
                ],
                SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID
            );

            transaction.add(
                createAssociatedTokenAccountInstruction(
                    walletKeyPair.publicKey,
                    destination,
                    destPublicKey,
                    mintPublicKey
                )
            );
            transaction.add(
                createTransferInstruction(
                    fromTokenAccount,
                    destination,
                    walletKeyPair.publicKey,
                    amount * 1000000000,
                    [],
                    TOKEN_PROGRAM_ID
                ));
        }

        const signature = await connection.sendTransaction(transaction, [walletKeyPair]);
        const latestBlockHash = await connection.getLatestBlockhash();
        await connection.confirmTransaction({
            blockhash: latestBlockHash.blockhash,
            lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
            signature: signature,
        }, 'confirmed');
        console.log(signature);

    } catch (e) {
        console.log(e);
        await sendToken(userWallet, amount);
    }
}
