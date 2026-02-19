const pdf = require("pdf-parse");
const { textSplittingService } = require("../Services/textSplittingService");
const { getBookType } = require("../Services/Ai/getBookType");
const { sampleBookGeneration } = require("../Services/sampleBookGeneration");
const { getFictionPrompt } = require("../Services/Ai/getFictionPrompt");
const { getNonFictional } = require("../Services/Ai/getNon-FictionPrompt");

exports.postPDF = async (req, res) => {
  let chunks = [];
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const data = await pdf(req.file.buffer);
    const splitted = await textSplittingService(data.text);
    chunks.push(splitted);
    const sampleBook = await sampleBookGeneration(chunks[0]);
    getNonFictional(sampleBook);

    const BookType = await getBookType(sampleBook);

    if (BookType.type === "fiction") {
      getFictionPrompt(sampleBook);
    } else if (BookType.type === "nonfiction") {
      getNonFictional(sampleBook, BookType);
    }

    res.json({
      pages: data.numpages,
      BookType: BookType,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "PDF parsing failed" });
  }
};
