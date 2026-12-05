// Frozen observations of the packing desk. Each bit changes one recorded fact:
// the slip is present, the seal matches, or the scale agrees. Each row lists
// the visited stations, from arrival (0) to the desk closing the job (4).
export const deskTraces = [
  [0, 1, 4], [0, 2, 1, 4], [0, 1, 4], [0, 2, 3, 1, 4],
  [0, 1, 4], [0, 2, 1, 4], [0, 1, 4], [0, 2, 3, 4],
];
