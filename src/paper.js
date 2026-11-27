/**
 * Build an exam paper from a question bank.
 *
 * A paper is reproducible: the same bank, seed and options produce the same
 * questions in the same order, so a teacher can regenerate a lost copy and a
 * student cannot claim the paper changed. Selection is a plain shuffle with a
 * seeded generator; it is not a sampling guarantee.
 */

import { createRng } from './rng.js';

const asSet = (value) => {
  if (value === undefined || value === null) return null;
  const list = Array.isArray(value) ? value : [value];
  return list.length ? new Set(list.map(String)) : null;
};

export function filterQuestions(questions, filters = {}) {
  const subjects = asSet(filters.subjects);
  const grades = asSet(filters.grades);
  const difficulties = asSet(filters.difficulties);
  const chapters = asSet(filters.chapters);

  return questions.filter((question) => {
    if (subjects && !subjects.has(String(question.subject))) return false;
    if (grades && !grades.has(String(question.grade ?? ''))) return false;
    if (difficulties && !difficulties.has(String(question.difficulty))) return false;
    if (chapters && !chapters.has(String(question.chapter ?? ''))) return false;
    return true;
  });
}

/**
 * @param {object} bank { questions: [...] } in the thanaweya-mcq-kit shape
 * @param {object} config { count, seed, filters, shuffleOptions }
 */
export function buildPaper(bank, config = {}) {
  if (!bank || !Array.isArray(bank.questions)) {
    throw new Error('bank.questions must be an array');
  }

  const { count = 20, seed = 'paper-seed', filters = {}, shuffleOptions = true } = config;
  const pool = filterQuestions(bank.questions, filters);
  if (pool.length === 0) {
    throw new Error('no questions match these filters');
  }
  const rng = createRng(seed);
  const wanted = Math.max(0, Math.min(Number(count) || 0, pool.length));
  const chosen = rng.shuffle(pool).slice(0, wanted);

  const questions = chosen.map((question, index) => {
    const isMulti = question.type === 'multi';
    const order = shuffleOptions ? rng.shuffle(question.options.map((_, position) => position)) : question.options.map((_, position) => position);
    const options = order.map((position) => question.options[position]);
    const prepared = {
      number: index + 1,
      id: question.id,
      type: isMulti ? 'multi' : 'single',
      stem: question.stem,
      options,
    };
    if (isMulti) {
      prepared.correct = order
        .map((position, newIndex) => (question.answerIndices.includes(position) ? newIndex : -1))
        .filter((value) => value >= 0)
        .sort((left, right) => left - right);
    } else {
      prepared.correct = [order.indexOf(question.answerIndex)];
    }
    return prepared;
  });

  return {
    seed: rng.seed,
    requested: Number(count) || 0,
    selected: questions.length,
    truncated: questions.length < (Number(count) || 0),
    filters: { ...filters },
    questions,
  };
}

/** The answer key as plain rows, ready to print or export. */
export function answerKey(paper) {
  return paper.questions.map((question) => ({
    number: question.number,
    id: question.id,
    answers: question.correct.map((index) => index + 1),
  }));
}

/**
 * The answer key as CSV text, one row per question.
 *
 * Multi-answer questions list every correct option in the same cell, separated
 * by a semicolon, so a spreadsheet keeps one row per question instead of
 * spreading the answers over unnamed columns.
 *
 * @param {object} paper result of buildPaper
 * @returns {string}
 */
export function keyCsv(paper) {
  const rows = answerKey(paper).map((row) => [
    row.number,
    row.id,
    row.answers.join(';'),
  ]);
  return ['number,id,answers', ...rows.map((row) => row.join(','))].join('\n') + '\n';
}
