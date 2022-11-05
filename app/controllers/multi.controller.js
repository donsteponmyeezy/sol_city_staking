const db = require("../modals");
const web3 = require('@solana/web3.js');
const redeemer = require('./redeem.controller');
const bs = require('bs58');
const nacl = require('tweetnacl');
const Users = db.users;
const Transfers = db.transfers;
const Updates = db.updates;

exports.stakeAll = async function (req, res) {
     try {
          console.log(req.body.wallet + ' stakes all');
          const message = new TextEncoder().encode(req.body.wallet + ' stakes all');
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               let changed = [];
               const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
               for (const ele of req.body.nfts) {
                    const tokenMint = new web3.PublicKey(ele.mint);
                    const largestAccounts = await connection.getTokenLargestAccounts(tokenMint);
                    const checkTokenAccount = largestAccounts.value[0].address.toString();
                    const user = await Users.findOne({
                         where: {
                              wallet: req.body.wallet,
                              mint: ele.mint,
                              tokenAccount: checkTokenAccount,
                              staked: 0
                         }
                    })
                    await Updates.create({
                         mint: ele.mint,
                         action: req.body.wallet + ' Donkey staked',
                         update: 'Prev tokens ' + user.tokens + ' Prev redeemed ' + user.redeemed + ' staked at ' + user.stakedAt,
                         time: new Date()
                    })
                    await Users.update({
                         staked: 1,
                         unstaked: 'null',
                         stakedAt: new Date(),
                         tokens: 0,
                         redeemed: 0
                    }, {
                         where: {
                              wallet: req.body.wallet,
                              tokenAccount: checkTokenAccount,
                              mint: ele.mint,
                              staked: 0,
                         }
                    });

                    const result = await Users.findOne({
                         where: {
                              wallet: req.body.wallet,
                              mint: ele.mint,
                              tokenAccount: checkTokenAccount,
                         }
                    });
                    changed.push({
                         mint: result.mint,
                         tokenAccount: result.tokenAccount,
                         staked: true,
                         link: result.link,
                         time: Date.parse(result.stakedAt),
                         tokens: result.tokens - result.redeemed
                    })
               }

               res.status(200).send({ message: 'Complete', nfts: changed })
          }
     } catch (error) {
          console.log(req.body.wallet + ' failed to stake all');
          console.log(error);
          res.status(500).send({ message: 'Error' })
     }
}

exports.unstakeAll = async function (req, res) {
     try {
          console.log(req.body.wallet + ' unstake all');
          const message = new TextEncoder().encode(req.body.wallet + ' unstakes all');
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               let changed = [];
               const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
               let amount = 0;
               for (const ele of req.body.nfts) {
                    const tokenMint = new web3.PublicKey(ele.mint);
                    const largestAccounts = await connection.getTokenLargestAccounts(tokenMint);
                    const checkTokenAccount = largestAccounts.value[0].address.toString();
                    const nft = await Users.findOne({ where: { wallet: req.body.wallet, staked: 1, mint: ele.mint } });
                    await Updates.create({
                         mint: nft.mint,
                         action: req.body.wallet + ' Donkey Unstaked',
                         update: 'Prev tokens ' + nft.tokens + ' Prev redeemed ' + nft.redeemed + ' staked at ' + nft.stakedAt,
                         time: new Date()
                    })
                    if (nft.tokenAccount === checkTokenAccount) {
                         if (nft.tokens - nft.redeemed > 0) {
                              amount += nft.tokens - nft.redeemed;
                         }
                         await nft.update({
                              staked: 0,
                              unstaked: 'User Unstaked',
                              tokens: 0,
                              redeemed: 0
                         }, {
                              where: {
                                   wallet: req.body.wallet,
                                   mint: ele.mint,
                                   tokenAccount: checkTokenAccount,
                                   staked: 1
                              }
                         });
                         const result = await Users.findOne({
                              where: {
                                   wallet: req.body.wallet,
                                   mint: ele.mint,
                                   tokenAccount: checkTokenAccount,
                              }
                         });
                         changed.push({
                              mint: result.mint,
                              tokenAccount: result.tokenAccount,
                              staked: false,
                              link: result.link,
                         });
                    }
               }

               if (amount > 0) {

                    await Transfers.create({
                         wallet: req.body.wallet,
                         amount: amount,
                         paid: 0
                    })
                    redeemer.sendToken(req.body.wallet, amount);

               }
               res.status(200).send({ message: 'Complete', nfts: changed })
          }
     } catch (e) {
          console.log(req.body.wallet + ' fails to unstake all');
          console.log(e);
          res.status(500).send({ message: 'Error' });
     }
}


exports.redeemAll = async function (req, res) {
     try {
          console.log(req.body.wallet + ' redeems all')
          const message = new TextEncoder().encode(req.body.wallet + ' redeems all');
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               let amount = 0;
               for (const ele of req.body.nfts) {
                    const nft = await Users.findOne({ where: { wallet: req.body.wallet, staked: 1, mint: ele.mint } });
                    if (nft.tokens - nft.redeemed > 0) {
                         amount += nft.tokens - nft.redeemed;
                         await nft.update({ redeemed: nft.tokens });
                    }
               }

               if (amount > 0) {

                    await Transfers.create({
                         wallet: req.body.wallet,
                         amount: amount,
                         paid: 0
                    })

                    redeemer.sendToken(req.body.wallet, amount);
               }

               res.status(200).send({ message: 'Complete' })
          }
     } catch (e) {
          console.log(req.body.wallet + ' fails to redeem all')
          console.log(e);
          res.status(500).send({ message: 'Error' });
     }
}

