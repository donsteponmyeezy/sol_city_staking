const db = require("../modals");
const { createAssociatedTokenAccountInstruction, createTransferInstruction, TOKEN_PROGRAM_ID } = require("@solana/spl-token");
const { Connection, PublicKey, Transaction, Keypair, sendAndConfirmTransaction, LAMPORTS_PER_SOL} = require('@solana/web3.js');
const pear = require('../config/id.json');
const walletKeyPair = Keypair.fromSecretKey(new Uint8Array(pear));
const SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID = new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL');
const Transfers = db.transfers;


exports.sendToken = async function (userWallet, amount) {
    const connection = new Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
    const mintPublicKey = new PublicKey('HAYsDsV8uQVJcrM3NMYrHZUvxoTSfhfns6yNxhPGZyiq');
    const destPublicKey = new PublicKey(userWallet);
    const fromTokenAccount = new PublicKey('GEvECWjMyvP1SbU6EF4mPHeXwK61LbiLZodLExLv6T2v');

    //web3.clusterApiUrl('mainnet-beta')

    try {
        //check if user has a token account already
        const destTokenAccounts = await connection.getParsedTokenAccountsByOwner(destPublicKey, { programId: TOKEN_PROGRAM_ID });
        const destTokenAccount = destTokenAccounts.value.find((ele) => ele.account.data.parsed.info.mint === 'HAYsDsV8uQVJcrM3NMYrHZUvxoTSfhfns6yNxhPGZyiq');
        let transaction = new Transaction();
        //if yes transfer the token
        let holder;
        if (destTokenAccount) {
            transaction.add(
                createTransferInstruction(
                    fromTokenAccount,
                    destTokenAccount.pubkey,
                    walletKeyPair.publicKey,
                    amount * LAMPORTS_PER_SOL,
                    [],
                    TOKEN_PROGRAM_ID
                ));
            //if not create the account and send the token
        } else {
            const [destination] = await PublicKey.findProgramAddress(
                [
                    destPublicKey.toBuffer(),
                    TOKEN_PROGRAM_ID.toBuffer(),
                    mintPublicKey.toBuffer(),
                ],
                SPL_ASSOCIATED_TOKEN_ACCOUNT_PROGRAM_ID
            );
            
            holder = destination.toString();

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
                    amount * LAMPORTS_PER_SOL,
                    [],
                    TOKEN_PROGRAM_ID
                ));
        }

        const signature = await sendAndConfirmTransaction(connection, transaction, [walletKeyPair]);
        await Transfers.update({
             tokenAccount: destTokenAccount? destTokenAccount.pubkey.toString() : holder,
             paid: 1,
             signature: signature
            }, { where: { 
                wallet: userWallet,
                paid: 0,
                amount: amount
            }})
    } catch (e) {
        console.log(e);
       throw 'Error Making transfer';
    }
}
