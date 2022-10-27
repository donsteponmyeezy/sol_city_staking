module.exports = app => {
    const users = require("./controller");
    const multi = require('./multi.controller');
    var router = require("express").Router()
    router.post("/stake", users.stake)
    router.get('/mypunks/:id', users.mypunks)
    router.post('/unstake', users.unstake)
    router.post('/redeem', users.redeem)
    router.post('/unstakeAll', multi.unstakeAll)
    router.post('/redeemAll', multi.redeemAll)
    router.post('/stakeAll', multi.stakeAll)
    app.use('/api/nfts', router)
}