/*
 * STARTER CONTENT — edit this file to add your own lessons and documents.
 * Each lesson needs a unique "id" (notes and progress are saved against it).
 */
const SUBJECT_COLORS = {
  'Mathematics': '#2b4bd1',
  'Physics': '#b0414f',
  'Biology': '#1f7a52',
  'Computer Science': '#6b45b8',
  'English': '#97610a'
};

const LESSONS = [
  {
    id: 'derivatives', subject: 'Mathematics', title: 'Derivatives: rates of change',
    summary: 'What a derivative measures and the three rules you use most.',
    concepts: ['Slope of the tangent', 'Power rule', 'Chain rule'],
    sections: [
      { heading: 'The idea', text: ['A derivative tells you how fast a quantity is changing at one instant. On a graph it is the slope of the tangent line at that point.', 'Formally, f′(x) is the limit of (f(x + h) − f(x)) / h as h approaches 0.'] },
      { heading: 'Core rules', text: ['Power rule: the derivative of xⁿ is n·xⁿ⁻¹.', 'Product rule: (uv)′ = u′v + uv′.', 'Chain rule: the derivative of f(g(x)) is f′(g(x))·g′(x).'] },
      { heading: 'Worked example', text: ['For y = (3x + 1)², the outer derivative is 2(3x + 1) and the inner derivative is 3, so y′ = 6(3x + 1).'] }
    ],
    takeaways: ['A derivative is an instantaneous rate of change.', 'A zero derivative marks a flat point, which may be a maximum, a minimum or neither.', 'Use the chain rule whenever one function sits inside another.']
  },
  {
    id: 'probability', subject: 'Mathematics', title: 'Probability basics',
    summary: 'Combine events correctly with the addition and multiplication rules.',
    concepts: ['Sample space', 'Independent events', 'Conditional probability'],
    sections: [
      { heading: 'Counting outcomes', text: ['When all outcomes are equally likely, P(A) = outcomes in A divided by all outcomes.'] },
      { heading: 'Combining events', text: ['P(A or B) = P(A) + P(B) − P(A and B).', 'P(A and B) = P(A) × P(B given A). If A and B are independent, this is simply P(A) × P(B).'] }
    ],
    takeaways: ['Probabilities lie between 0 and 1.', 'P(not A) = 1 − P(A).', 'Mutually exclusive events are not the same as independent events.']
  },
  {
    id: 'newton', subject: 'Physics', title: 'Newton’s laws of motion',
    summary: 'How forces explain why things start, stop and turn.',
    concepts: ['Inertia', 'F = ma', 'Action and reaction'],
    sections: [
      { heading: 'First law', text: ['An object stays at rest or moves at constant velocity unless a net external force acts on it.'] },
      { heading: 'Second law', text: ['Net force equals mass times acceleration (F = ma, for constant mass). A 2 kg cart pushed with a 6 N net force accelerates at 3 m/s².'] },
      { heading: 'Third law', text: ['If A pushes on B, B pushes on A with an equal force in the opposite direction. The two forces act on different objects, so they do not cancel.'] }
    ],
    takeaways: ['Constant velocity means zero net force.', 'Always draw a free-body diagram first.', 'Action–reaction pairs act on different bodies.']
  },
  {
    id: 'cells', subject: 'Biology', title: 'Cell structure',
    summary: 'The main organelles and how plant and animal cells differ.',
    concepts: ['Nucleus', 'Mitochondria', 'Cell membrane'],
    sections: [
      { heading: 'Shared parts', text: ['The cell membrane controls what enters and leaves. The nucleus holds most of the DNA. Mitochondria release energy through aerobic respiration. Ribosomes build proteins.'] },
      { heading: 'Plant cells', text: ['Plant cells also have a cellulose cell wall, chloroplasts for photosynthesis, and usually one large central vacuole.'] }
    ],
    takeaways: ['Structure follows function.', 'Plant cells have mitochondria as well as chloroplasts.', 'Bacteria have no nucleus.']
  },
  {
    id: 'binary-search', subject: 'Computer Science', title: 'Binary search',
    summary: 'Find an item in a sorted list by halving the search range.',
    concepts: ['Sorted input', 'Low, high, middle', 'O(log n)'],
    sections: [
      { heading: 'How it works', text: ['Compare the target with the middle item. If the target is smaller, keep the left half; if larger, keep the right half. Repeat until you find it or the range is empty.'] },
      { heading: 'Cost', text: ['Each step halves the range, so a million items need at most 20 comparisons.'] }
    ],
    takeaways: ['The list must be sorted.', 'Update low or high past the middle, or the loop may never end.', 'Time complexity is O(log n).']
  },
  {
    id: 'paragraphs', subject: 'English', title: 'Building a clear paragraph',
    summary: 'One idea per paragraph: point, evidence, explanation, link.',
    concepts: ['Topic sentence', 'Evidence', 'Linking'],
    sections: [
      { heading: 'The shape', text: ['Open with a topic sentence that states your point. Support it with evidence such as a quotation, fact or example.'] },
      { heading: 'Explain and link', text: ['Say how the evidence proves the point, then connect to your argument or the next paragraph.'] }
    ],
    takeaways: ['If you have two points, write two paragraphs.', 'Evidence never speaks for itself.', 'Read your topic sentences alone to test the argument.']
  }
];

/* "url" can be a path inside this folder or an https:// link. */
const SAMPLE_DOCS = [
  { id: 's-formulas', title: 'Calculus formula sheet', subject: 'Mathematics', type: 'PDF', description: 'Derivative rules on one page.', url: 'files/calculus-formula-sheet.pdf' },
  { id: 's-newton', title: 'Newton’s laws slides', subject: 'Physics', type: 'Slides', description: 'Three-slide revision deck (PDF).', url: 'files/newtons-laws-slides.pdf' },
  { id: 's-cells', title: 'Cell structure notes', subject: 'Biology', type: 'Notes', description: 'Plain-text revision notes.', url: 'files/cell-structure-notes.txt' },
  { id: 's-bisect', title: 'Python bisect module', subject: 'Computer Science', type: 'Link', description: 'Official docs for binary search helpers.', url: 'https://docs.python.org/3/library/bisect.html' }
];
