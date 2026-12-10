require("dotenv").config();
const {connectDB} = require("./db/db_connection.js");

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

connectDB();
