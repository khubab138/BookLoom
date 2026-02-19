const express = require("express");
const { postPDF } = require("../controllers/pdfController");
const { fileUploadServices } = require("../Services/fileUploadServices");

const router = express.Router();

router.post("/uploads", fileUploadServices, postPDF);

module.exports = router;
