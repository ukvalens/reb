export const nodes = [
  {
    id: "1",
    type: "input",
    data: {
      label: "All Students 0",
    },
    position: { x: 100, y: -100 },
    style: {
      background: "#63B3ED",
      color: "white",
      width: 100,
    },
  },
  {
    id: "2",
    data: {
      courseId: "889",
      label: "Test 0",
    },
    position: { x: 100, y: 0 },
    style: {
      width: 100,
    },
  },
  {
    id: "3",
    data: {
      courseFullName:
        "BL1: English teacher training and self-study manual-Beginner 1",
      courseId: "782",
      label: "BL1: 0",
    },
    position: { x: 400, y: -50 },
  },
  {
    id: "4",
    data: {
      courseFullName:
        "BL2: English teacher training and self-study manual-Beginner 2",
      courseId: "784",
      label: "BL2: 0",
    },
    position: { x: 400, y: 100 },
  },
  {
    id: "5",
    data: {
      courseFullName:
        "BL3: English teacher training and self-study manual-Beginner 3",
      courseId: "489",
      label: "BL3: 0",
    },
    position: { x: 400, y: 200 },
  },
  {
    id: "6",
    data: {
      courseFullName:
        "IL1: English Teacher Training and Self-study manual-Intermediate 1",
      courseId: "788",
      label: "IL1: 0",
    },
    position: { x: 600, y: 0 },
  },
  {
    id: "7",
    data: {
      courseFullName:
        "IL2: English Teacher Training and Self-study manual-Intermediate 2",
      courseId: "789",
      label: "IL2: 0",
    },
    position: { x: 600, y: 100 },
  },
  {
    id: "8",
    data: {
      courseFullName:
        "IL3: English Teacher Training and Self-study manual-Intermediate 3",
      courseId: "790",
      label: "IL3: 0",
    },
    position: { x: 600, y: 200 },
  },
  {
    id: "9",
    type: "output",
    data: {
      label: "Certified",
    },
    position: { x: 600, y: 300 },
    style: { background: "green", color: "#fff" },
  },
];

export const edges = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    label: "Doing the PA testing",
    type: 'Lightness',
  },
  {
    id: "e2-3",
    source: "2",
    target: "3",
    label: "0-29%",
    animated: true,
    type: 'Lightness',
  },
  {
    id: "e2-4",
    source: "2",
    target: "4",
    label: "30-49%",
    type: 'Lightness',
  },
  {
    id: "e2-6",
    source: "2",
    target: "6",
    label: "50-69%",
    type: 'Lightness',
  },
  {
    id: "e2-7",
    source: "2",
    target: "7",
    label: "70-100%",
    type: 'Lightness',
  },
  {
    id: "e3-4",
    source: "3",
    target: "4",
    label: "70%",
    type: 'step',
  },
  {
    id: "e4-5",
    source: "4",
    target: "5",
    label: "70%",
    type: 'step',
  },
  {
    id: "e5-6",
    source: "5",
    target: "6",
    label: "70%",
    type: 'step',
  },
  {
    id: "e6-7",
    source: "6",
    target: "7",
    label: "70%",
    type: 'Lightness',
  },
  {
    id: "e7-8",
    source: "7",
    target: "8",
    label: "70%",
    type: 'step',
  },
  {
    id: "e8-9",
    source: "8",
    target: "9",
    label: "70%",
    type: 'step',
  },
];

