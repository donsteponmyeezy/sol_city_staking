const db = require("../modals");
const web3 = require('@solana/web3.js');
db.sequelize.sync();
const Users = db.users;
const Updates = db.updates;

async function main() {
    const connection = new web3.Connection("https://holy-maximum-silence.solana-mainnet.quiknode.pro/5fdfa2bfb9140feb398358bc6a86f640b89603e8/", 'confirmed');
    const time = Date.now();
    const data = await Users.findAll({
        where: {
            staked: 1
        }
    });
    
    for (const ele of data) {
        const holder = await connection.getSignaturesForAddress(new web3.PublicKey(ele.mint), { limit: 1});
        const stakeDate = new Date(ele.stakedAt);
        if(holder[0].blockTime > stakeDate.valueOf()) {
            await Updates.create({
                mint: ele.mint,
                action: ele.wallet + ' Donkey Moved',
                update: 'Prev tokens ' + ele.tokens + ' Prev redeemed ' + ele.redeemed + ' staked at ' + ele.stakedAt,
                time: new Date()
            })
            await Users.update({
                staked: 2, unstaked: 'Donke Moved'
            }, {
                where: {
                    mint: ele.mint,
                    staked: 1
                }
            })
        };
        const timeStaked = new Date(ele.stakedAt).getTime();
        const difftime = time - timeStaked;
        const days = Math.floor(difftime / 1000 / 60 / 60 / 24);

        if (days  * 30 > ele.tokens * 30) {
            await Users.update({
                tokens: days * 30 
            }, {
                where: {
                    mint: ele.mint,
                    staked: 1
                }
            })
        };

        

    }
}

main();

