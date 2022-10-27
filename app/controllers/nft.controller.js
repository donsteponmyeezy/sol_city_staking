const db = require("../modals")
const redeemer = require('./redeem.controller');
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
               tokenacc: req.body.tokenacc,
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

exports.mypunks = async function (req, res) {
     let datastore = [];
     let data = await Users.findAll({
          where: {
               wallet: req.params.id,
               staked: 1
          }
     });
     data.forEach(element => {
          let time = new Date(element.stakedAt).getTime()
          datastore.push({ mint: element.mint, time: time, tokens: element.tokens - element.redeemed })
     });
     res.status(200).send(datastore)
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

