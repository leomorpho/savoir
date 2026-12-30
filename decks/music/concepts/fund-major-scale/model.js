import {comparison} from '../../keyboard.js';

const rounds = {
  half: [
    {
      question: "In G major, move from degree 7 up to the tonic. Which key follows F♯?",
      reference: ["F♯", [6]],
      choices: [["G♭", [6]], ["G", [7]], ["G♯", [8]]],
      answer: 1,
      why: "F♯ to G is one half step. G♭ would sound at the same pitch as F♯.",
      watch: "Find the starting key.",
      hint: "A half step reaches the very next key, including black keys.",
    },
    {
      question: "In D major, move from degree 3 up to degree 4. Which key follows F♯?",
      reference: ["F♯", [6]],
      choices: [["G", [7]], ["G♯", [8]], ["A", [9]]],
      answer: 0,
      why: "Degrees 3 and 4 lie a half step apart. F♯ rises to G.",
      watch: "Find the starting key.",
      hint: "A half step reaches the very next key, including black keys.",
    },
    {
      question: "In F major, move from degree 3 up to degree 4. Which key follows A?",
      reference: ["A", [9]],
      choices: [["B", [11]], ["C", [12]], ["B♭", [10]]],
      answer: 2,
      why: "The next key above A is B♭, the fourth degree of F major.",
      watch: "Find the starting key.",
      hint: "A half step reaches the very next key, including black keys.",
    },
  ],
  whole: [
    {
      question: "In D major, move from degree 2 up to degree 3. Which key follows E?",
      reference: ["E", [4]],
      choices: [["F", [5]], ["F♯", [6]], ["G", [7]]],
      answer: 1,
      why: "E to F is only a half step. The next half step reaches F♯.",
      watch: "Find the starting key.",
      hint: "A whole step crosses two half steps. Count black and white keys.",
    },
    {
      question: "In F major, move from degree 1 up to degree 2. Which key follows F?",
      reference: ["F", [5]],
      choices: [["G", [7]], ["G♭", [6]], ["A", [9]]],
      answer: 0,
      why: "F to G spans a whole step. The black key between them counts.",
      watch: "Find the starting key.",
      hint: "A whole step crosses two half steps. Count black and white keys.",
    },
    {
      question: "In G major, move from degree 1 up to degree 2. Which key follows G?",
      reference: ["G", [7]],
      choices: [["A♭", [8]], ["B", [11]], ["A", [9]]],
      answer: 2,
      why: "The first step of a major scale is whole. G rises two half steps to A.",
      watch: "Find the starting key.",
      hint: "A whole step crosses two half steps. Count black and white keys.",
    },
  ],
};

export const {row, tasks, settings, timeline, figures, button} = comparison("Next note", rounds,
  "When a melody moves by step, its key tells you whether to move one key or two, counting the black keys.");
