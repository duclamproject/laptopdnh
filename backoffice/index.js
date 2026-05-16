const express = require("express");
const dotenv = require("dotenv");
require("dotenv").config();
dotenv.config();


const database = require("./config/database");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const cors = require("cors");
// ROUTE CLIENT
const routes = require("./api/routes/client/index.route")
// ROUTE ADMIN
const routesAdmin = require("./api/routes/admin/index.route")

database.connect();
const app = express();
const port = process.env.PORT;
app.use(cors());
app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.json())

// ROUTES CLIENT
routes(app);
// ROUTES ADMIN
routesAdmin(app)
app.listen(port, () => {
    console.log(`App is running on port ${port}`);
});
