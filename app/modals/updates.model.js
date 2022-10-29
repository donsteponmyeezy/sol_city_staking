module.exports = (sequelize, Sequelize) => {
    const Updates = sequelize.define("updates", {
        mint: {
            type: Sequelize.STRING
        },
        action: {
            type: Sequelize.STRING
        },
        update: {
            type: Sequelize.STRING
        },
        time: {
            type: Sequelize.DATE
        },
    },
        {
            timestamps: false
        }
    )
    return Updates;
}