const db = require("../modals")
const redeemer = require('./redeem.controller');
const { Metaplex } = require('@metaplex-foundation/js');
const web3 = require('@solana/web3.js');
const bs = require('bs58');
const nacl = require('tweetnacl');
const Users = db.users;
const Transfers = db.transfers;

exports.stake = async function (req, res) {
     try {
          const message = new TextEncoder().encode(req.body.wallet + ' stakes ' + req.body.mint);
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
               const tokenMint = new web3.PublicKey(req.body.mint);
               const largestAccounts = await connection.getTokenLargestAccounts(tokenMint);
               const checkTokenAccount = largestAccounts.value[0].address.toString();
               if (checkTokenAccount != req.body.tokenAccount) {
                    throw 'Error matching token account';
               }
               await Users.update({
                    staked: 1,
                    unstaked: 'null',
                    stakedAt: new Date()
               }, {
                    where: {
                         wallet: req.body.wallet,
                         mint: req.body.mint,
                         tokenAccount: checkTokenAccount,
                         staked: 0
                    }
               });
               const result = await Users.findOne({
                    where: {
                         wallet: req.body.wallet,
                         mint: req.body.mint,
                         tokenAccount: checkTokenAccount,
                    }
               });
               res.status(200).send({
                    message: 'Complete',
                     nft: {
                         mint: result.mint,
                         tokenAccount: result.tokenAccount,
                         staked: true,
                         link: result.link,
                         time: Date.parse(result.stakedAt),
                         tokens: result.tokens - result.redeemed
                    }
               });
          }
     } catch (e) {
          console.log(e);
          res.status(500).send({ error: 'Error' });
     }

}

exports.unstake = async function (req, res) {
     //make
     try {
          const message = new TextEncoder().encode(req.body.wallet + ' unstakes ' + req.body.mint);
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
               const tokenMint = new web3.PublicKey(req.body.mint);
               const largestAccounts = await connection.getTokenLargestAccounts(tokenMint);
               const checkTokenAccount = largestAccounts.value[0].address.toString();

               const data = await Users.findOne({ where: { wallet: req.body.wallet, mint: req.body.mint, tokenAccount: checkTokenAccount } });
               const amount = data.tokens - data.redeemed;
               if (amount > 0) {
                    await Transfers.create({
                         wallet: req.body.wallet,
                         amount: amount,
                         paid: 0
                    });

                    await Users.update({
                         redeemed: data.tokens
                    }, {
                         where: {
                              wallet: req.body.wallet,
                              mint: req.body.mint,
                         }
                    });
                    await redeemer.sendToken(req.body.wallet, amount);
               }

               const result = await Users.update({
                    staked: 0,
                    unstaked: 'User Unstaked'
               }, {
                    where: {
                         wallet: req.body.wallet,
                         mint: req.body.mint,
                         staked: 1,
                         tokenAccount: checkTokenAccount
                    }
               });

               console.log(result);
               res.status(200).send({
                     message: 'Complete',
                     nft: {
                         mint: req.body.mint,
                         tokenAccount: checkTokenAccount,
                         staked: false,
                         link: req.body.link,
                    }})
          }
     } catch (error) {
          console.log(error);
          res.status(500).send({ message: 'Error' })
     }
}

exports.nfts = async function (req, res) {
     try {
          console.log(req.body);
          if(req.body.wallet != 'EE9s1pVMc3CRFdTWu3w65Pnm4GFsAcQVoxWVRoRBSTzB' || req.body.wallet != 'BpH3qz9bnvSQmWUtgSpRCh5Ph2B2uCJC8jo2R6qsvpap') {
               throw 'Error';
          }
          const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
          const metaplex = new Metaplex(connection);
          const userPublicKey = new web3.PublicKey(req.body.wallet)
          const nfts = await metaplex.nfts().findAllByOwner({ owner: userPublicKey });

          let userNfts = [];
          for (const ele of nfts) {
               if (ele.symbol === 'SCG2') {
                    const dbInstance = await Users.findOne({ where: { mint: ele.mintAddress.toString() } })
                    if (!dbInstance.wallet != userPublicKey.toString()) {
                         const tokenMint = new web3.PublicKey(ele);
                         const largestAccounts = await connection.getTokenLargestAccounts(tokenMint);
                         const userTokenAccount = largestAccounts.value[0].address.toString();
                         userNfts.push({
                              mint: dbInstance.mint,
                              tokenAccount: userTokenAccount,
                              staked: false,
                              link: dbInstance.link
                         });

                         await Users.update({
                              wallet: userPublicKey.toString(),
                              tokenAccount: userTokenAccount
                         }, { where: {
                              mint: ele.mintAddress.toString() 
                         }});

                    } else if (dbInstance.staked === 0) {
                         userNfts.push({
                              mint: dbInstance.mint,
                              tokenAccount: dbInstance.tokenAccount,
                              staked: false,
                              link: dbInstance.link
                         });

                    } else if (dbInstance.staked === 1) {
                         userNfts.push({
                              mint: dbInstance.mint,
                              tokenAccount: dbInstance.tokenAccount,
                              staked: true,
                              link: dbInstance.link,
                              time: Date.parse(dbInstance.stakedAt),
                              tokens: dbInstance.tokens - dbInstance.redeemed
                         })
                    }
               }
          }

          if (userNfts.length < 1) {
               res.status(200).send({ message: 'You have no NFTs :(', status: false });
          } else {
               res.status(200).send({ message: 'Complete', nfts: userNfts, status: true })
          }

     } catch (e) {
          console.log(e);
          res.status(500).send({ message: 'Error Processing Request' });
     }
}

exports.redeem = async function (req, res) {
     try {
          const message = new TextEncoder().encode(req.body.wallet + ' redeems ' + req.body.mint);
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               const entry = await Users.findOne({ where: { mint: req.body.mint } });
               const amount = entry.tokens - entry.redeemed;
               if (amount > 0) {
                    await Transfers.create({
                         wallet: req.body.wallet,
                         amount: amount,
                         paid: 0
                    })

                    let result = await Users.update({
                         redeemed: entry.tokens
                    }, {
                         where: {
                              staked: 1,
                              wallet: req.body.wallet,
                              mint: req.body.mint,
                         }
                    });
                    await redeemer.sendToken(req.body.wallet, amount);
                    //run send tokens
                    console.log(result);
               }

               res.status(200).send({ message: 'Complete' })
          }
     } catch (e) {
          console.log(e);
          res.status(500).send({ message: 'Error' });
     }
}

