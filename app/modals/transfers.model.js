module.exports = (sequelize, Sequelize) => {
    const Transfers = sequelize.define("transfers", {
        wallet: {
            type: Sequelize.STRING
        },
        tokenAccount: {
            type: Sequelize.STRING
        },
        amount: {
            type: Sequelize.INTEGER
        },
        paid: {
            type: Sequelize.INTEGER
        },
        signature: {
            type: Sequelize.STRING
        }
    },
        {
            timestamps: false
        }
    )
    return Transfers;
}