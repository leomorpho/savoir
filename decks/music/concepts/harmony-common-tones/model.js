import {comparison} from '../../keyboard.js';

const rounds = {
  one: [
    {
      question: "Which voicing shares exactly 1 key with C? Compare the same octaves.",
      reference: ["C", [0, 4, 7]],
      choices: [["G · D–G–B", [2, 7, 11]], ["Am · A–C–E", [-3, 0, 4]], ["Dm · D–F–A", [2, 5, 9]]],
      answer: 0,
      why: "G stays on the same key.",
      watch: "Look at all three keys in the first voicing.",
      hint: "Count the identical keys in both rows. A repeated letter in a new octave moves to a different key.",
    },
    {
      question: "Which voicing shares exactly 1 key with Am? Compare the same octaves.",
      reference: ["Am", [-3, 0, 4]],
      choices: [["C · C–E–G", [0, 4, 7]], ["G · G–B–D", [-5, -1, 2]], ["Dm · D–F–A", [-10, -7, -3]]],
      answer: 2,
      why: "A stays on the same key.",
      watch: "Look at all three keys in the first voicing.",
      hint: "Count the identical keys in both rows. A repeated letter in a new octave moves to a different key.",
    },
    {
      question: "Which voicing shares exactly 1 key with F? Compare the same octaves.",
      reference: ["F", [-7, -3, 0]],
      choices: [["Am · A–C–E", [-3, 0, 4]], ["G · G–B–D", [-5, -1, 2]], ["C · C–E–G", [0, 4, 7]]],
      answer: 2,
      why: "C stays on the same key.",
      watch: "Look at all three keys in the first voicing.",
      hint: "Count the identical keys in both rows. A repeated letter in a new octave moves to a different key.",
    },
  ],
  two: [
    {
      question: "Which voicing shares exactly 2 keys with C? Compare the same octaves.",
      reference: ["C", [0, 4, 7]],
      choices: [["F · C–F–A", [0, 5, 9]], ["Am · A–C–E", [-3, 0, 4]], ["G · D–G–B", [2, 7, 11]]],
      answer: 1,
      why: "C and E stay on the same keys.",
      watch: "Look at all three keys in the first voicing.",
      hint: "Count the identical keys in both rows. A repeated letter in a new octave moves to a different key.",
    },
    {
      question: "Which voicing shares exactly 2 keys with Am? Compare the same octaves.",
      reference: ["Am", [-3, 0, 4]],
      choices: [["F · F–A–C", [-7, -3, 0]], ["G · G–B–D", [-5, -1, 2]], ["Dm · D–F–A", [2, 5, 9]]],
      answer: 0,
      why: "A and C stay on the same keys.",
      watch: "Look at all three keys in the first voicing.",
      hint: "Count the identical keys in both rows. A repeated letter in a new octave moves to a different key.",
    },
    {
      question: "Which voicing shares exactly 2 keys with F? Compare the same octaves.",
      reference: ["F", [-7, -3, 0]],
      choices: [["G · G–B–D", [-5, -1, 2]], ["C · C–E–G", [0, 4, 7]], ["Dm · D–F–A", [-10, -7, -3]]],
      answer: 2,
      why: "F and A stay on the same keys.",
      watch: "Look at all three keys in the first voicing.",
      hint: "Count the identical keys in both rows. A repeated letter in a new octave moves to a different key.",
    },
  ],
};

export const {row, tasks, settings, timeline, figures, button} = comparison("Next chord", rounds,
  "A held pitch can connect two chords even when their roots are different.");
