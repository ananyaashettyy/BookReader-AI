export function isLastParagraphOfPart(queue, index) {
  if (!queue[index] || !queue[index + 1]) {
    return true;
  }

  return queue[index].part !== queue[index + 1].part;
}

export function isLastParagraphOfChapter(queue, index) {
  if (!queue[index] || !queue[index + 1]) {
    return true;
  }

  return queue[index].chapter !== queue[index + 1].chapter;
}

