const db = require("../modals")
const redeemer = require('./redeem.controller');
const { Metaplex } = require('@metaplex-foundation/js');
const web3 = require('@solana/web3.js');
const bs = require('bs58');
const nacl = require('tweetnacl');
const Users = db.users;
const Transfers = db.transfers;
const Updates = db.updates;

exports.stake = async function (req, res) {
     try {
          console.log(req.body.wallet + ' stakes ' + req.body.mint);
          const message = new TextEncoder().encode(req.body.wallet + ' stakes ' + req.body.mint);
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
               const tokenMint = new web3.PublicKey(req.body.mint);
               const largestAccounts = await connection.getTokenLargestAccounts(tokenMint);
               const checkTokenAccount = largestAccounts.value[0].address.toString();
               const user = await Users.findOne({
                    where: {
                         wallet: req.body.wallet,
                         mint: req.body.mint,
                         tokenAccount: checkTokenAccount,
                         staked: 0
                    }
               })
               if (checkTokenAccount != req.body.tokenAccount) {
                    console.log(req.body.wallet + ' failed to stake ' + req.body.mint)
                    throw 'Error matching token account';
               }
               await Updates.create({
                    mint: req.body.mint,
                    action: req.body.wallet + ' Donkey staked',
                    update: 'Prev tokens ' + user.tokens + ' Prev redeemed ' + user.redeemed + ' staked at ' + user.stakedAt,
                    time: new Date()
               })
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
          console.log(req.body.wallet + ' failed to stake ' + req.body.mint);
          console.log(e);
          res.status(500).send({ error: 'Error' });
     }

}

exports.unstake = async function (req, res) {
     //make
     try {
          console.log(req.body.wallet + ' unstakes ' + req.body.mint)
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
                    await Updates.create({
                         mint: req.body.mint,
                         action: req.body.wallet + ' Donkey Unstaked',
                         update: 'Prev tokens ' + data.tokens + ' Prev redeemed ' + data.redeemed + ' staked at ' + data.stakedAt,
                         time: new Date()
                    })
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

               res.status(200).send({
                    message: 'Complete',
                    nft: {
                         mint: req.body.mint,
                         tokenAccount: checkTokenAccount,
                         staked: false,
                         link: req.body.link,
                    }
               })
          }
     } catch (error) {
          console.log(req.body.wallet + ' failed to unstake ' + req.body.mint)
          console.log(error);
          res.status(500).send({ message: 'Error' })
     }
}

exports.nfts = async function (req, res) {
     try {
          console.log(req.body);
          const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
          const metaplex = new Metaplex(connection);
          const userPublicKey = new web3.PublicKey(req.body.wallet)
          const nfts = await metaplex.nfts().findAllByOwner({ owner: userPublicKey });

          let userNfts = [];
          for (const ele of nfts) {
               if (ele.symbol === 'SCG2') {
                    const dbInstance = await Users.findOne({ where: { mint: ele.mintAddress.toString() } })
                    const largestAccounts = await connection.getTokenLargestAccounts(ele.mintAddress);
                    const userTokenAccount = largestAccounts.value[0].address.toString();
                    if (dbInstance.wallet != userPublicKey.toString() || dbInstance.tokenAccount != userTokenAccount) {

                         userNfts.push({
                              mint: dbInstance.mint,
                              tokenAccount: userTokenAccount,
                              staked: false,
                              link: dbInstance.link
                         });

                         await Updates.create({
                              mint: dbInstance.mint,
                              action: req.body.wallet + ' Donkey New Owner',
                              update: 'Prev tokens ' + dbInstance.tokens + ' Prev redeemed ' + dbInstance.redeemed + ' staked at ' + dbInstance.stakedAt,
                              time: new Date()
                         })

                         await Users.update({
                              wallet: userPublicKey.toString(),
                              tokenAccount: userTokenAccount,
                              staked: 0,
                              tokens: 0,
                              redeemed: 0
                         }, {
                              where: {
                                   mint: ele.mintAddress.toString()
                              }
                         });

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

          const staked = await Users.count({ where: { staked: 1 } });
          if (userNfts.length < 1) {
               res.status(200).send({ message: 'You have no NFTs :(', status: false, staked: staked });
          } else {
               res.status(200).send({ message: 'Complete', nfts: userNfts, status: true, staked: staked })
          }

     } catch (e) {
          console.log(e);
          res.status(500).send({ message: 'Error Processing Request' });
     }
}

exports.redeem = async function (req, res) {
     try {
          console.log(req.body.wallet + ' redeems ' + req.body.mint)
          const message = new TextEncoder().encode(req.body.wallet + ' redeems ' + req.body.mint);
          if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
               throw 'Error Invalid Signature';
          } else {
               const entry = await Users.findOne({ where: { mint: req.body.mint, wallet: req.body.wallet } });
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
          console.log(req.body.wallet + ' failed to redeem ' + req.body.mint)
          console.log(e);
          res.status(500).send({ message: 'Error' });
     }
}

exports.retry = async function (req, res) {
     try {
          const entry = await Transfers.findOne({ where: { wallet: req.body.wallet, paid: 0 } });
          await redeemer.sendToken(entry.wallet, entry.amount)
     } catch (e) {
          console.log('Failed transfer for ' + req.body.wallet);
     }

     res.end();
}