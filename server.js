const express = require("express")
const app = express()
const cors = require("cors")

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended: true}))

const db = require("./app/modals")
db.sequelize.sync()

app.get("/", (req, res) => {
    res.json({ message: "Welcome to the Jungle Juice Staking Service"})
})

require("./app/routes/routes")(app)
const PORT = process.env.PORT || 3005



app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`)
})


//ADDD SSB PUNKS TO LIST