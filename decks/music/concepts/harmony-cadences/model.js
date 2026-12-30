import {comparison} from '../../keyboard.js';

const rounds = {
  tonic: [
    {
      question: "In C major, follow V with the tonic triad (I).",
      reference: ["G", [-5, -1, 2]],
      choices: [["C", [0, 4, 7]], ["Am", [-3, 0, 4]], ["F", [-7, -3, 0]]],
      answer: 0,
      why: "The root of tonic triad (I) in C major is C.",
      watch: "The upper keyboard shows the dominant chord.",
      hint: "Find the root of the requested chord in this key, then compare the bass.",
    },
    {
      question: "In F major, follow V with the tonic triad (I).",
      reference: ["C", [0, 4, 7]],
      choices: [["Gm", [-5, -2, 2]], ["F", [-7, -3, 0]], ["Dm", [-10, -7, -3]]],
      answer: 1,
      why: "The root of tonic triad (I) in F major is F.",
      watch: "The upper keyboard shows the dominant chord.",
      hint: "Find the root of the requested chord in this key, then compare the bass.",
    },
    {
      question: "In G major, follow V with the tonic triad (I).",
      reference: ["D", [2, 6, 9]],
      choices: [["Em", [-8, -5, -1]], ["Am", [-3, 0, 4]], ["G", [-5, -1, 2]]],
      answer: 2,
      why: "The root of tonic triad (I) in G major is G.",
      watch: "The upper keyboard shows the dominant chord.",
      hint: "Find the root of the requested chord in this key, then compare the bass.",
    },
  ],
  deceptive: [
    {
      question: "In C major, follow V with the submediant triad (vi).",
      reference: ["G", [-5, -1, 2]],
      choices: [["C", [0, 4, 7]], ["Am", [-3, 0, 4]], ["F", [-7, -3, 0]]],
      answer: 1,
      why: "The root of submediant triad (vi) in C major is A.",
      watch: "The upper keyboard shows the dominant chord.",
      hint: "Find the root of the requested chord in this key, then compare the bass.",
    },
    {
      question: "In F major, follow V with the submediant triad (vi).",
      reference: ["C", [0, 4, 7]],
      choices: [["Gm", [-5, -2, 2]], ["F", [-7, -3, 0]], ["Dm", [-10, -7, -3]]],
      answer: 2,
      why: "The root of submediant triad (vi) in F major is D.",
      watch: "The upper keyboard shows the dominant chord.",
      hint: "Find the root of the requested chord in this key, then compare the bass.",
    },
    {
      question: "In G major, follow V with the submediant triad (vi).",
      reference: ["D", [2, 6, 9]],
      choices: [["Em", [-8, -5, -1]], ["Am", [-3, 0, 4]], ["G", [-5, -1, 2]]],
      answer: 0,
      why: "The root of submediant triad (vi) in G major is E.",
      watch: "The upper keyboard shows the dominant chord.",
      hint: "Find the root of the requested chord in this key, then compare the bass.",
    },
  ],
};

export const {row, tasks, settings, timeline, figures, button} = comparison("Last chord", rounds,
  "Keep the dominant and change only what follows it. The final root changes how the progression ends.");
