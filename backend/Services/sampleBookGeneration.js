exports.sampleBookGeneration = async (chunks) => {
  const raw = chunks.map((item, index) => ({
    pageContent: item.pageContent.replace(/\s+/g, " ").trim(),
    pageNumber: index,
  }));

  return raw;
};
