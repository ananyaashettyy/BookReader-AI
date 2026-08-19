export function findPart(queue, partNumber) {
  const pattern = new RegExp(`part\\s+${partNumber}\\b`, "i");
  return queue.findIndex((item) => pattern.test(item.part));
}

export function findChapter(queue, chapterNumber) {
  const pattern = new RegExp(`chapter\\s+${chapterNumber}\\b`, "i");
  return queue.findIndex((item) => pattern.test(item.chapter));
}

export function skipIntroduction(queue) {
  const introductionWords = ["introduction", "preface", "foreword", "prologue"];

  const index = queue.findIndex((item) => {
    const part = item.part.toLowerCase();
    return part !== "unknown part" && !introductionWords.some((word) => part.includes(word));
  });

  return index >= 0 ? index : 0;
}

export function findNextChapter(queue, currentIndex) {
  if (!queue[currentIndex]) {
    return -1;
  }

  const currentChapter = queue[currentIndex].chapter;

  for (let i = currentIndex + 1; i < queue.length; i += 1) {
    if (queue[i].chapter !== currentChapter) {
      return i;
    }
  }

  return -1;
}

export function findNextPart(queue, currentIndex) {
  if (!queue[currentIndex]) {
    return -1;
  }

  const currentPart = queue[currentIndex].part;

  for (let i = currentIndex + 1; i < queue.length; i += 1) {
    if (queue[i].part !== currentPart) {
      return i;
    }
  }

  return -1;
}

export function findPreviousChapter(queue, currentIndex) {
  if (!queue[currentIndex]) {
    return -1;
  }

  const currentChapter = queue[currentIndex].chapter;

  for (let i = currentIndex - 1; i >= 0; i -= 1) {
    if (queue[i].chapter !== currentChapter) {
      return i;
    }
  }

  return -1;
}
