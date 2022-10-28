module.exports = (sequelize, Sequelize) => {
    const Users = sequelize.define("users", {
        wallet: {
            type: Sequelize.STRING
        },
        mint: {
            type: Sequelize.STRING
        },
        tokenAccount: {
            type: Sequelize.STRING
        },
        staked: {
            type: Sequelize.INTEGER
        },
        unstaked: {
            type: Sequelize.STRING
        },
        stakedAt: {
            type: Sequelize.DATE
        },
        tokens: {
            type: Sequelize.INTEGER
        },
        redeemed: {
            type: Sequelize.INTEGER
        },
        link: {
            type: Sequelize.STRING
        }
    },
        {
            timestamps: false
        }
    )
    return Users;
}