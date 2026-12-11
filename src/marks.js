// The Northlight mark and the shapes it morphs through. All drawn on a 100 x 100 box.
export const MARKS = {
  // Four-point north star
  star: 'M50 3 C53 33 67 47 97 50 C67 53 53 67 50 97 C47 67 33 53 3 50 C33 47 47 33 50 3 Z',
  // The N monogram
  n: 'M17 89 V11 H35 L65 58 V11 H83 V89 H65 L35 42 V89 Z',
  // A 16:9 frame
  frame: 'M5 24 H95 V76 H5 Z',
  // Play
  play: 'M24 10 L92 50 L24 90 Z',
  // A point of light, used as the loader's first shape
  dot: 'M50 44 C53.3 44 56 46.7 56 50 C56 53.3 53.3 56 50 56 C46.7 56 44 53.3 44 50 C44 46.7 46.7 44 50 44 Z',
};
