const db = require("../modals")
const redeemer = require('./redeem.controller');
const bs = require('bs58');
const nacl = require('tweetnacl');
const Users = db.users

exports.stakeAll = async function (req, res) {
     const message = new TextEncoder().encode(req.body.wallet + ' stakes all');
     if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
          res.status(500).send({ error: 'Error Invalid Signature' });
     } else {
          try {
               for (const nft of req.body.data) {
                    console.log(nft);

                    await Users.update({
                         wallet: nft.wallet,
                         tokenacc: nft.tokenacc,
                         staked: 1,
                         unstaked: 'null',
                         stakedAt: new Date()
                    }, {
                         where: {
                              mint: nft.mint,
                              staked: 0
                         }
                    })
               }
               res.status(200).send('Staked')
          } catch (error) {
               res.status(500).send({ message: 'Error' })
          }
     }
}

exports.unstakeAll = async function (req, res) {
     const message = new TextEncoder().encode(req.body.wallet + ' unstakes all');
     if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
          res.status(500).send({ error: 'Error Invalid Signature' });
     } else {
          const data = await Users.findAll({ where: { wallet: req.body.wallet, staked: 1 } });
          let amount = 0;
          for (const ele of data) {
               amount += ele.tokens - ele.redeemed;
          }

          await Users.update({
               staked: 0,
               unstaked: 'User Unstaked',
               tokens: 0,
               redeemed: 0
          }, {
               where: {
                    wallet: req.body.wallet,
               }
          });
          if (amount > 0) {
               redeemer.sendToken(req.body.wallet, amount);
               //await Payouts.create({ userWallet: req.body.wallet, price: amount})
          }
          res.status(200).send("Unstaked All")
     }
}


exports.redeemAll = async function (req, res) {
     const message = new TextEncoder().encode(req.body.wallet + ' redeems all');
     if (!nacl.sign.detached.verify(message, bs.decode(req.body.signature), bs.decode(req.body.wallet))) {
          res.status(500).send({ error: 'Error Invalid Signature' });
     } else {
          const data = await Users.findAll({ where: { wallet: req.body.wallet, staked: 1 } });
          let amount = 0;
          for (const ele of data) {
               if (ele.tokens - ele.redeemed > 0) {
                    amount += ele.tokens - ele.redeemed;
                    await Users.update({
                         redeemed: ele.tokens
                    }, {
                         where: {
                              staked: 1,
                              wallet: req.body.wallet,
                              mint: ele.mint,
                         }
                    });
               }

          }
          if (amount > 0) {
               redeemer.sendToken(req.body.wallet, amount);
               // await Payouts.create({ userWallet: req.body.wallet, price: amount})
               //run send tokens

          }
          res.status(200).send("redeemed All")
     }
}

