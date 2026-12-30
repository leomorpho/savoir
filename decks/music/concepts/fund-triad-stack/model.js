import {comparison} from '../../keyboard.js';

const rounds = {
  third: [
    {
      question: "Complete a C major triad between C and G.",
      reference: ["C · G", [0, 7]],
      choices: [["D", [0, 2, 7]], ["E", [0, 4, 7]], ["F", [0, 5, 7]]],
      answer: 1,
      why: "C to E and E to G each span three letters.",
      watch: "The outer keys give the root and fifth.",
      hint: "Count three letters from the root, including the root.",
    },
    {
      question: "Complete a D minor triad between D and A.",
      reference: ["D · A", [2, 9]],
      choices: [["F", [2, 5, 9]], ["G", [2, 7, 9]], ["E", [2, 4, 9]]],
      answer: 0,
      why: "D to F is a minor third. F to A is a major third.",
      watch: "The outer keys give the root and fifth.",
      hint: "Count three letters from the root, including the root.",
    },
    {
      question: "Complete an A minor triad between A and E.",
      reference: ["A · E", [-3, 4]],
      choices: [["D", [-3, 2, 4]], ["B", [-3, -1, 4]], ["C", [-3, 0, 4]]],
      answer: 2,
      why: "A to C and C to E are two consecutive thirds.",
      watch: "The outer keys give the root and fifth.",
      hint: "Count three letters from the root, including the root.",
    },
  ],
  fifth: [
    {
      question: "Add a fifth above the root to complete F major from F and A.",
      reference: ["F · A", [-7, -3]],
      choices: [["B", [-7, -3, -1]], ["D", [-7, -3, 2]], ["C", [-7, -3, 0]]],
      answer: 2,
      why: "A to C spans a third, making F–A–C.",
      watch: "Start with the root and third.",
      hint: "Stack another third on the higher note.",
    },
    {
      question: "Complete G major above G and B.",
      reference: ["G · B", [-5, -1]],
      choices: [["C", [-5, -1, 0]], ["D", [-5, -1, 2]], ["E", [-5, -1, 4]]],
      answer: 1,
      why: "B to D spans a third, making G–B–D.",
      watch: "Start with the root and third.",
      hint: "Stack another third on the higher note.",
    },
    {
      question: "Complete E minor above E and G.",
      reference: ["E · G", [4, 7]],
      choices: [["B", [4, 7, 11]], ["A", [4, 7, 9]], ["C", [4, 7, 12]]],
      answer: 0,
      why: "G to B spans a third, making E–G–B.",
      watch: "Start with the root and third.",
      hint: "Stack another third on the higher note.",
    },
  ],
};

export const {row, tasks, settings, timeline, figures, button} = comparison("Missing note", rounds,
  "When writing a chord, spell the three letters first. Then use the key to choose their accidentals.");
