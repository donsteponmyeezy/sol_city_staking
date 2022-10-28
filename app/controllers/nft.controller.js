const db = require("../modals")
const redeemer = require('./redeem.controller');
const { Metaplex } = require('@metaplex-foundation/js');
const web3 = require('@solana/web3.js');
const bs = require('bs58');
const nacl = require('tweetnacl');
const Users = db.users

exports.stake = async function (req, res) {
     const message = new TextEncoder().encode(req.body.wallet + ' stakes ' + req.body.mint);
     if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
          res.status(500).send({ error: 'Error Invalid Signature' });
     } else {
          let result = await Users.update({
               wallet: req.body.wallet,
               tokenAccount: req.body.tokenacc,
               staked: 1,
               unstaked: 'null',
               stakedAt: new Date()
          }, {
               where: {
                    mint: req.body.mint
               }
          });
          console.log(result);
          res.status(200).send(result);
     }
}

exports.unstake = async function (req, res) {
     const message = new TextEncoder().encode(req.body.wallet + ' unstakes ' + req.body.mint);
     if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
          res.status(500).send({ error: 'Error Invalid Signature' });
     } else {
          const data = await Users.findOne({ where: { wallet: req.body.wallet, mint: req.body.mint } });
          const amount = data.tokens - data.redeemed;

          const result = await Users.update({
               staked: 0,
               unstaked: 'User Unstaked'
          }, {
               where: {
                    wallet: req.body.wallet,
                    mint: req.body.mint,
               }
          });
          if (amount > 0) {
               await Users.update({
                    redeemed: data.tokens
               }, {
                    where: {
                         wallet: req.body.wallet,
                         mint: req.body.mint,
                    }
               });
               redeemer.sendToken(req.body.wallet, amount);
          }
          console.log(result);
          res.status(200).send("Unstaked")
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
                    if (dbInstance.wallet != userPublicKey.toString()) {
                         userNfts.push({ mint: dbInstance.mint, staked: false, link: dbInstance.link });
                         await dbInstance.update({ wallet: userPublicKey.toString() });
                    } else if (dbInstance.staked === 0) {

                         userNfts.push({ mint: dbInstance.mint, staked: false, link: dbInstance.link });
                    } else if (dbInstance.staked === 1) {
                         userNfts.push({ mint: dbInstance.mint, staked: true, link: dbInstance.link, time: Date.parse(dbInstance.stakedAt), tokens: dbInstance.tokens - dbInstance.redeemed })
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
     const message = new TextEncoder().encode(req.body.wallet + ' redeems ' + req.body.mint);
     if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
          res.status(500).send({ error: 'Error Invalid Signature' });
     } else {
          const entry = await Users.findOne({ where: { mint: req.body.mint } });
          const amount = entry.tokens - entry.redeemed;
          if (amount > 0) {

               let result = await Users.update({
                    redeemed: entry.tokens
               }, {
                    where: {
                         staked: 1,
                         wallet: req.body.wallet,
                         mint: req.body.mint,
                    }
               });
               redeemer.sendToken(req.body.wallet, amount);
               //await Payouts.create({ userWallet: req.body.wallet, price: amount}).then()
               //run send tokens
               console.log(result);
          }

          res.status(200).send("redeemed")
     }
}

