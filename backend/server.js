//peckages
const express = require("express");
const dotenv = require("dotenv");

//Initializations
const app = express();
dotenv.config();
//imports
const pdfRoutes = require("./routes/pdfRoutes");

app.use("/pdf", pdfRoutes);

app.listen(5482, () => {
  `Serevr Running on http://localhost:5482`;
});
