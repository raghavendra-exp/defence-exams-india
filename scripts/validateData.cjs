const fs = require('fs');
const path = require('path');

const CHUNKS_DIR = path.join(__dirname, '..', 'src', 'data', 'questions', 'chunks');

const EXPECTED_CHUNKS = [
  'nda.json',
  'cds.json',
  'afcat.json',
  'agniveer-army.json',
  'agniveer-navy.json',
  'agniveer-air-force.json',
  'coast-guard.json',
  'technical-entries.json'
];

let totalQuestions = 0;
let errors = 0;
const seenIds = new Set();

console.log('Validating Defence Exams India Question Bank...');

for (const fileName of EXPECTED_CHUNKS) {
  const filePath = path.join(CHUNKS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    console.error(`ERROR: Missing chunk file ${fileName}`);
    errors++;
    continue;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`ERROR: Failed to parse ${fileName}:`, err.message);
    errors++;
    continue;
  }

  if (!Array.isArray(data) || data.length === 0) {
    console.error(`ERROR: ${fileName} must be a non-empty JSON array.`);
    errors++;
    continue;
  }

  data.forEach((q, idx) => {
    if (!q.id || !q.exam || !q.question || !q.questionHi || !Array.isArray(q.options) || q.options.length < 4) {
      console.error(`ERROR: Invalid schema at ${fileName}[${idx}] (id: ${q.id})`);
      errors++;
    }
    if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= (q.options ? q.options.length : 0)) {
      console.error(`ERROR: Invalid answer index at ${fileName}[${idx}] (id: ${q.id})`);
      errors++;
    }
    if (seenIds.has(q.id)) {
      console.error(`ERROR: Duplicate question ID "${q.id}" in ${fileName}`);
      errors++;
    }
    seenIds.add(q.id);
  });

  console.log(`  OK  ${fileName.padEnd(24)} -> ${data.length} questions`);
  totalQuestions += data.length;
}

console.log(`Total validated questions: ${totalQuestions}`);

if (errors > 0 || totalQuestions < 10000) {
  console.error(`Validation failed with ${errors} error(s) (expected >= 10,000 questions).`);
  process.exit(1);
}

console.log('All dataset integrity checks passed!');
