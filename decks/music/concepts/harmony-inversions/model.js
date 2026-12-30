import {comparison} from '../../keyboard.js';

const rounds = {
  first: [
    {
      question: "Put the C triad in first inversion. The choices run from low to high.",
      reference: ["C", [-12, -8, -5]],
      choices: [["C E G", [-12, -8, -5]], ["E G C", [-8, -5, 0]], ["G C E", [-5, 0, 4]]],
      answer: 1,
      why: "The third of C is E. It must be in the bass.",
      watch: "Find the lowest key in the original chord.",
      hint: "Check which chord member is lowest in the second voicing.",
    },
    {
      question: "Put the Am triad in first inversion. The choices run from low to high.",
      reference: ["Am", [-3, 0, 4]],
      choices: [["C E A", [0, 4, 9]], ["E A C", [4, 9, 12]], ["A C E", [-3, 0, 4]]],
      answer: 0,
      why: "The third of Am is C. It must be in the bass.",
      watch: "Find the lowest key in the original chord.",
      hint: "Check which chord member is lowest in the second voicing.",
    },
    {
      question: "Put the F triad in first inversion. The choices run from low to high.",
      reference: ["F", [-7, -3, 0]],
      choices: [["C F A", [0, 5, 9]], ["F A C", [-7, -3, 0]], ["A C F", [-3, 0, 5]]],
      answer: 2,
      why: "The third of F is A. It must be in the bass.",
      watch: "Find the lowest key in the original chord.",
      hint: "Check which chord member is lowest in the second voicing.",
    },
  ],
  second: [
    {
      question: "Put the C triad in second inversion. The choices run from low to high.",
      reference: ["C", [-12, -8, -5]],
      choices: [["C E G", [-12, -8, -5]], ["E G C", [-8, -5, 0]], ["G C E", [-5, 0, 4]]],
      answer: 2,
      why: "The fifth of C is G. It must be in the bass.",
      watch: "Find the lowest key in the original chord.",
      hint: "Check which chord member is lowest in the second voicing.",
    },
    {
      question: "Put the Am triad in second inversion. The choices run from low to high.",
      reference: ["Am", [-3, 0, 4]],
      choices: [["C E A", [0, 4, 9]], ["E A C", [4, 9, 12]], ["A C E", [-3, 0, 4]]],
      answer: 1,
      why: "The fifth of Am is E. It must be in the bass.",
      watch: "Find the lowest key in the original chord.",
      hint: "Check which chord member is lowest in the second voicing.",
    },
    {
      question: "Put the F triad in second inversion. The choices run from low to high.",
      reference: ["F", [-7, -3, 0]],
      choices: [["C F A", [0, 5, 9]], ["F A C", [-7, -3, 0]], ["A C F", [-3, 0, 5]]],
      answer: 0,
      why: "The fifth of F is C. It must be in the bass.",
      watch: "Find the lowest key in the original chord.",
      hint: "Check which chord member is lowest in the second voicing.",
    },
  ],
};

export const {row, tasks, settings, timeline, figures, button} = comparison("Voicing", rounds,
  "A different bass can join two chords by step while the same three note names remain in the harmony.");
