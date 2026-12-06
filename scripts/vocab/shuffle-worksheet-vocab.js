#!/usr/bin/env node
/**
 * Script to add vocab definition shuffling to all worksheet HTML files.
 * This ensures the vocabulary matching exercise has randomized definition order.
 * Usage: node scripts/vocab/shuffle-worksheet-vocab.js <directory> [--dry-run]
 * Choose a specific worksheet folder; paths are relative to the working directory.
 */

const fs = require('fs');
const path = require('path');

// JavaScript snippet to inject into each worksheet
const shuffleScript = `
  <script>
    // Shuffle vocab definitions on page load for randomized matching exercises
    (function() {
      const defsContainer = document.querySelector('.vocab-defs');
      if (!defsContainer) return;

      const defs = Array.from(defsContainer.querySelectorAll('.vocab-def'));
      if (defs.length === 0) return;

      // Fisher-Yates shuffle
      for (let i = defs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [defs[i], defs[j]] = [defs[j], defs[i]];
      }

      // Re-assign letters after shuffling
      const letters = 'abcdefghijklmnopqrstuvwxyz';
      defs.forEach((def, idx) => {
        const letterSpan = def.querySelector('.letter');
        if (letterSpan) {
          letterSpan.textContent = letters[idx] + '.';
        }
      });

      // Clear and re-append in shuffled order
      defsContainer.innerHTML = '';
      defs.forEach(def => defsContainer.appendChild(def));
    })();
  </script>
`;

// Recursively find all HTML files in a directory
function findHtmlFiles(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(findHtmlFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }

  return results;
}

function main() {
  const args = process.argv.slice(2);
  const directories = args.filter(arg => !arg.startsWith('--'));
  if (directories.length !== 1 || args.some(arg => arg.startsWith('--') && arg !== '--dry-run')) {
    throw new Error('Usage: node scripts/vocab/shuffle-worksheet-vocab.js <directory> [--dry-run]');
  }
  const dryRun = args.includes('--dry-run');
  const worksheetsDir = path.resolve(directories[0]);
  if (!fs.existsSync(worksheetsDir) || !fs.statSync(worksheetsDir).isDirectory()) {
    throw new Error(`Worksheet directory not found: ${worksheetsDir}`);
  }
  const files = findHtmlFiles(worksheetsDir).sort();
  // Read and validate the entire batch before making any changes.
  const contents = new Map(files.map(file => [file, fs.readFileSync(file, 'utf-8')]));
  for (const [file, content] of contents) {
    if (content.includes('vocab-defs') && !content.includes('Shuffle vocab definitions on page load') && !content.includes('</body>')) {
      throw new Error(`Missing </body> in ${file}; no worksheets changed.`);
    }
  }

  let updated = 0;
  let skipped = 0;
  let noVocab = 0;

  for (const file of files) {
    let content = contents.get(file);

    // Skip if already has our shuffle script
    if (content.includes('Shuffle vocab definitions on page load')) {
      console.log(`⏭️  Skipped (already has script): ${path.relative(worksheetsDir, file)}`);
      skipped++;
      continue;
    }

    // Check if file has vocab matching section
    if (!content.includes('vocab-defs')) {
      console.log(`📄 Skipped (no vocab-defs): ${path.relative(worksheetsDir, file)}`);
      noVocab++;
      continue;
    }

    // Insert script before </body>
    if (content.includes('</body>')) {
      content = content.replace('</body>', shuffleScript + '</body>');
      if (!dryRun) fs.writeFileSync(file, content, 'utf-8');
      console.log(`${dryRun ? "Would update" : "Updated"}: ${path.relative(worksheetsDir, file)}`);
      updated++;
    } else {
      console.log(`⚠️  No </body> tag found: ${path.relative(worksheetsDir, file)}`);
    }
  }

  console.log('\n📊 Summary:');
  console.log(`   ${dryRun ? "Would update" : "Updated"}: ${updated}`);
  console.log(`   Skipped (already has script): ${skipped}`);
  console.log(`   Skipped (no vocab section): ${noVocab}`);
  console.log(`   Total files: ${files.length}`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
