const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");

exports.textSplittingService = async (buffer) => {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 2800,
    chunkOverlap: 0,
    separators: ["\n\n", "\n", ". ", " ", ""],
  });

  return await splitter.createDocuments([buffer]);
};
