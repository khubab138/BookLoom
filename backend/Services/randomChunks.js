exports.getRandomChunks = (arr, totalCount) => {
  if (!Array.isArray(arr) || arr.length === 0) return [];

  const size = arr.length;
  const third = Math.floor(size / 3);

  const startPart = arr.slice(0, third);
  const middlePart = arr.slice(third, third * 2);
  const endPart = arr.slice(third * 2);

  const pickRandom = (array, count) =>
    array.sort(() => Math.random() - 0.5).slice(0, count);

  // divide how many to pick from each section
  const fromEach = Math.max(1, Math.floor(totalCount / 3));

  return [
    ...pickRandom(startPart, fromEach),
    ...pickRandom(middlePart, fromEach),
    ...pickRandom(endPart, totalCount - fromEach * 2),
  ];
};
