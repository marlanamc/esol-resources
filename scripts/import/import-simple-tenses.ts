/**
 * Script to batch import Simple tense complete guides
 *
 * Usage: npm run import:simple-tenses -- --dry-run
 * Omit --dry-run only when intentionally importing into the configured database.
 */

import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'node-html-parser';
import { PrismaClient } from '@prisma/client';
import { requireSafeDbTarget } from '../lib/require-safe-db-target.js';

let prisma: PrismaClient;

interface ActivityMetadata {
    title: string;
    description: string;
    type: string;
    level: string;
    category: string;
    htmlContent: string;
}

function extractMetadata(htmlPath: string): ActivityMetadata {
    const htmlContent = fs.readFileSync(htmlPath, 'utf-8');
    const root = parse(htmlContent);

    const getMetaContent = (name: string): string => {
        const meta = root.querySelector(`meta[name="${name}"]`);
        return meta?.getAttribute('content') || '';
    };

    const title = root.querySelector('title')?.textContent?.trim() ||
                  path.basename(htmlPath, '.html').replace(/-/g, ' ');

    const description = getMetaContent('description') ||
                       `Interactive ${getMetaContent('activity-type')} for ${title}`;

    const type = getMetaContent('activity-type') || 'guide';
    const level = getMetaContent('activity-level') || 'intermediate';
    const category = getMetaContent('activity-category') || 'grammar';

    return {
        title,
        description,
        type,
        level,
        category,
        htmlContent
    };
}

async function importActivity(htmlPath: string, filename: string) {
    try {
        console.log(`\n📚 Importing: ${filename}`);

        if (!fs.existsSync(htmlPath)) {
            console.log(`   ⚠️  File not found, skipping...`);
            return null;
        }

        const metadata = extractMetadata(htmlPath);

        // Check if already imported
        const existing = await prisma.activity.findFirst({
            where: {
                title: metadata.title
            }
        });

        if (existing) {
            console.log(`   ℹ️  Already exists (ID: ${existing.id}), skipping...`);
            return 'skipped';
        }

        const content = JSON.stringify({
            type: 'legacy-html',
            html: metadata.htmlContent,
            imported: new Date().toISOString()
        });

        const activity = await prisma.activity.create({
            data: {
                title: metadata.title,
                description: metadata.description,
                type: metadata.type,
                level: metadata.level,
                category: metadata.category,
                content: content,
                createdBy: null
            }
        });

        console.log(`   ✅ Imported successfully (ID: ${activity.id})`);
        return 'imported';
    } catch (error) {
        console.error(`   ❌ Error:`, error);
        return null;
    }
}

async function batchImport() {
    console.log('🚀 Starting batch import of Simple tense guides...\n');

    const legacyDir = path.resolve(__dirname, '../../_legacy/activities');

    // List of Simple tense activities to import
    const simpleTenseFiles = [
        'present-simple-complete-guide.html',
        'past-simple-complete-guide.html',
        'future-simple-complete-guide.html',
        'simple-tenses-review-guide.html',
        'will-vs-going-to-complete-guide.html',
    ];

    const args = process.argv.slice(2);
    if (args.some((arg) => arg !== '--dry-run')) throw new Error('Usage: npm run import:simple-tenses -- [--dry-run]');
    const missing = simpleTenseFiles.filter((file) => !fs.existsSync(path.join(legacyDir, file)));
    if (missing.length) throw new Error(`Missing legacy inputs in ${legacyDir}: ${missing.join(', ')}`);
    // Parse every input before opening a database connection.
    for (const file of simpleTenseFiles) extractMetadata(path.join(legacyDir, file));
    if (args.includes('--dry-run')) {
        console.log(`Validated ${simpleTenseFiles.length} legacy guides. No database connection or writes.`);
        return;
    }
    requireSafeDbTarget('import simple tense guides');
    prisma = new PrismaClient();
    let imported = 0;
    let skipped = 0;
    let failed = 0;

    for (const filename of simpleTenseFiles) {
        const filePath = path.join(legacyDir, filename);
        const result = await importActivity(filePath, filename);

        if (result === null) {
            failed++;
        } else if (result === 'imported') {
            imported++;
        } else {
            skipped++;
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 Import Summary:');
    console.log(`   ✅ Newly imported: ${imported}`);
    console.log(`   ℹ️  Already existed: ${skipped}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log('='.repeat(50));

    if (failed > 0) throw new Error(`${failed} imports failed; review errors before retrying.`);

    if (imported > 0) {
        console.log('\n🔗 View activities at: /dashboard/activities');
    }
}

// Main execution
batchImport()
    .then(() => {
        console.log('\n✨ Batch import complete!');
        process.exitCode = 0;
    })
    .catch((error) => {
        console.error('\n💥 Batch import failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma?.$disconnect();
    });
