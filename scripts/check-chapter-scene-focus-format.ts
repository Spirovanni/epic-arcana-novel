import { db } from '../src/lib/db';
import { chapters, scenes } from '../src/lib/schema';
import { eq, inArray } from 'drizzle-orm';

/**
 * Check chapter_scene_focus format across multiple chapters
 */

async function main() {
  console.log(`🔍 Checking chapter_scene_focus format...\n`);

  // Get reference chapters (earlier chapters to see the pattern)
  const referenceChapterNumbers = [123, 124, 125, 126, 127];
  const targetChapterNumbers = [194, 195, 198, 199];
  const allChapterNumbers = [...referenceChapterNumbers, ...targetChapterNumbers];

  const allChapters = await db
    .select()
    .from(chapters)
    .where(inArray(chapters.chapterNumber, allChapterNumbers))
    .orderBy(chapters.chapterNumber);

  console.log(`✅ Found ${allChapters.length} chapters\n`);

  // Examine scenes for each chapter
  for (const chapter of allChapters) {
    const isTarget = targetChapterNumbers.includes(chapter.chapterNumber!);
    const prefix = isTarget ? '🎯' : '📖';
    
    console.log(`${prefix} Chapter ${chapter.chapterNumber}: ${chapter.title}`);

    const chapterScenes = await db
      .select()
      .from(scenes)
      .where(eq(scenes.chapterId, chapter.id))
      .orderBy(scenes.sceneNumber);

    if (chapterScenes.length === 0) {
      console.log(`   ⚠️  No scenes found\n`);
      continue;
    }

    console.log(`   Scenes: ${chapterScenes.length}`);
    
    for (const scene of chapterScenes) {
      const csf = scene.chapterSceneFocus || '(null)';
      console.log(`   Scene ${scene.sceneNumber}: "${csf}"`);
    }
    console.log('');
  }

  console.log('\n📊 Format Analysis:\n');
  console.log('Reference chapters (123-127) show the expected format.');
  console.log('Target chapters (194, 195, 198, 199) need to match this format.\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
