// Rule BR-05: match score out of 100. Pure functions, no database.

import { STOPWORDS } from "./stopwords.js";
import { daysBetween, isValidDay, toDay } from "../common/dates.js";

export const MIN_SCORE = 40;

const LOCATION_POINTS = 30;
const DATE_POINTS_NEAR = 30;
const DATE_POINTS_FAR = 15;
const WORD_POINTS_MAX = 40;

export function tokenize(text) {
  const words = String(text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
  return words.filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

export function wordOverlap(lost, found) {
  const lostWords = new Set(tokenize(`${lost.title} ${lost.description}`));
  const foundWords = new Set(tokenize(`${found.title} ${found.description}`));

  if (lostWords.size === 0) {
    return { share: 0, shared: [] };
  }

  const shared = [...lostWords].filter((w) => foundWords.has(w));

  return { share: shared.length / lostWords.size, shared };
}

function datePoints(daysApart) {
  if (daysApart <= 3) return DATE_POINTS_NEAR;
  if (daysApart <= 14) return DATE_POINTS_FAR;
  return 0;
}

export function scoreMatch(lost, found) {
  const none = (why) => ({
    isMatch: false,
    score: 0,
    breakdown: null,
    reasons: [why],
  });

  if (lost.categoryId !== found.categoryId) {
    return none("Different category");
  }

  if (!isValidDay(toDay(lost.dateLost)) || !isValidDay(toDay(found.dateFound))) {
    return none("Invalid date");
  }

  const daysApart = daysBetween(lost.dateLost, found.dateFound);

  if (daysApart < 0) {
    return none("Found before the item was lost");
  }

  const location = lost.locationId === found.locationId ? LOCATION_POINTS : 0;
  const date = datePoints(daysApart);
  const { share, shared } = wordOverlap(lost, found);
  const words = Math.round(share * WORD_POINTS_MAX);
  const score = Math.min(100, location + date + words);

  const reasons = ["Same category"];

  if (location) reasons.push("Same location");

  if (date) {
    reasons.push(
      daysApart === 0
        ? "Found on the day it was lost"
        : `Found ${daysApart} day(s) after it was lost`
    );
  }

  if (shared.length) reasons.push(`Shared words: ${shared.join(", ")}`);

  return {
    isMatch: score >= MIN_SCORE,
    score,
    breakdown: { category: true, location, date, words, daysApart, sharedWords: shared },
    reasons,
  };
}
