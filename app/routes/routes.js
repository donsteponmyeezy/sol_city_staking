module.exports = app => {
    const users = require("../controllers/nft.controller");
    const multi = require('../controllers/multi.controller');
    var router = require("express").Router()
    router.post("/stake", users.stake)
    router.post('/mynfts', users.nfts)
    router.post('/unstake', users.unstake)
    router.post('/redeem', users.redeem)
    router.post('/unstakeAll', multi.unstakeAll)
    router.post('/redeemAll', multi.redeemAll)
    router.post('/stakeAll', multi.stakeAll)
    router.post('/retry', users.retry);

    app.use('/api/nfts', router)
}