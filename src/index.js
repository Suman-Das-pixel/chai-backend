require("dotenv").config();
const {connectDB} = require("./db/db_connection.js");
const {app} = require("./app.js");

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

connectDB()
.then( () => {
    app.listen(process.env.PORT || 8000 , ()=> {
        console.log(`Server listening on PORT ${process.env.PORT || 8000}`);
    });
})
.catch( (err)=> {
    console.log("Something wen't wrong" , err);
});
