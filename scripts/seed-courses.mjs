import { createClient } from '@supabase/supabase-js';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, basename, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'infrastructure_digitale');
const INSTRUCTOR_ID = 'f114d1c6-3b4d-468b-aa47-a6badc7fab31';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nntbptubvitdhpraiswb.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function esc(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function contentBlockToHtml(block) {
  switch (block.type) {
    case 'paragraph':
      return `<p>${block.data.text_content}</p>`;

    case 'table': {
      const headers = block.data.headers.map(h => `<th>${esc(h)}</th>`).join('');
      const rows = block.data.rows.map(r =>
        `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`
      ).join('');
      return `<figure><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></figure>`;
    }

    case 'alert_tip': {
      const icon = block.data.icon === 'warning' ? '⚠️' : '💡';
      return `<blockquote><p><strong>${icon} ${block.data.title}</strong></p><p>${block.data.text_content}</p></blockquote>`;
    }

    case 'interactive_canvas':
      if (block.data.render_engine === 'mermaid') {
        return `<div class="not-prose my-6"><pre class="mermaid-source">${block.data.code_content}</pre></div>`;
      }
      return '';

    case 'topology_placeholder':
      let html = `<blockquote><p>${block.data.image_description}</p></blockquote>`;
      if (block.data.suggested_mermaid_fallback) {
        html += `<div class="not-prose my-4"><pre class="mermaid-source">${block.data.suggested_mermaid_fallback}</pre></div>`;
      }
      return html;

    case 'cli_terminal':
      return `<pre><code>${block.data.commands.join('\n')}</code></pre>`;

    default:
      return '';
  }
}

function buildLessonContent(json) {
  const sections = [];
  const metadata = json.metadata;
  const badges = json.key_concepts_badges || [];
  const objectives = json.learning_objectives || [];

  sections.push(`<h2>${metadata.titre_chapitre}</h2>`);

  if (badges.length) {
    sections.push(`<p><strong>Concepts clés :</strong> ${badges.join(' · ')}</p>`);
  }

  if (objectives.length) {
    sections.push('<h3>Objectifs d\'apprentissage</h3><ul>');
    objectives.forEach(o => sections.push(`<li>${o}</li>`));
    sections.push('</ul>');
  }

  sections.push('<hr/>');

  for (const block of json.content_blocks) {
    const html = contentBlockToHtml(block);
    if (html) sections.push(html);
  }

  return sections.join('\n');
}

function getPartieKey(relativePath) {
  const parts = relativePath.replace(/\\/g, '/').split('/');
  return parts[0];
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

async function main() {
  console.log('Reading course data...');

  const courseDirs = readdirSync(DATA_DIR, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

  console.log(`Found ${courseDirs.length} course directories:`, courseDirs);

  for (const courseDir of courseDirs) {
    const coursePath = join(DATA_DIR, courseDir);
    const chapterFiles = [];

    function walkDir(dir, relativePath) {
      const entries = readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = join(dir, entry.name);
        const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          walkDir(fullPath, relPath);
        } else if (entry.isFile() && entry.name.endsWith('.json')) {
          chapterFiles.push({ fullPath, relPath });
        }
      }
    }

    walkDir(coursePath, '');
    console.log(`  ${courseDir}: ${chapterFiles.length} chapter files`);

    chapterFiles.sort((a, b) => a.relPath.localeCompare(b.relPath));

    const chaptersByPartie = {};
    for (const file of chapterFiles) {
      const partie = getPartieKey(file.relPath);
      if (!chaptersByPartie[partie]) chaptersByPartie[partie] = [];
      chaptersByPartie[partie].push(file);
    }

    const partieKeys = Object.keys(chaptersByPartie).sort();
    console.log(`    Parties: ${partieKeys.join(', ')}`);

    function cleanTitle(s) {
      return s.replace(/_/g, ' ').replace(/Module /i, '').trim();
    }

    const courseTitle = cleanTitle(courseDir);

    // Read all chapter JSONs to build descriptions
    const chapterJsons = [];
    for (const f of chapterFiles) {
      try {
        const json = JSON.parse(readFileSync(f.fullPath, 'utf-8'));
        chapterJsons.push(json);
      } catch { /* skip unreadable */ }
    }

    const totalDuration = chapterJsons.reduce((sum, j) => {
      return sum + (j.metadata?.estimated_read_time_min || 10);
    }, 0);

    const moduleCount = partieKeys.length;
    const lessonCount = chapterFiles.length;

    // Collect all unique key concepts
    const allConcepts = [...new Set(chapterJsons.flatMap(j => j.key_concepts_badges || []))].filter(Boolean);

    // Collect all learning objectives
    const allObjectives = chapterJsons.flatMap(j => j.learning_objectives || []).filter(Boolean);

    // Course short description
    const courseDescription = `Formation complète sur ${courseTitle.toLowerCase()}. Niveau intermédiaire.`;

    // Course long description
    const longDescriptionParts = [
      `## ${courseTitle}`,
      ``,
      `Cette formation couvre les concepts fondamentaux et avancés de ${courseTitle.toLowerCase()}.`,
      ``,
      `### Objectifs d'apprentissage`,
      ...(allObjectives.slice(0, 8).map(o => `- ${o}`)),
      ``,
    ];
    if (allConcepts.length > 0) {
      longDescriptionParts.push(`### Concepts clés abordés`);
      longDescriptionParts.push(...allConcepts.map(c => `- ${c}`));
      longDescriptionParts.push(``);
    }
    longDescriptionParts.push(`### Prérequis`);
    longDescriptionParts.push(`- Connaissances de base en informatique`);
    longDescriptionParts.push(`- Compréhension des concepts réseaux et systèmes`);
    longDescriptionParts.push(``);
    longDescriptionParts.push(`Cette formation est idéale pour les professionnels IT souhaitant renforcer leurs compétences en infrastructure.`);

    const courseLongDescription = longDescriptionParts.join('\n');

    console.log(`  Creating course: "${courseTitle}"...`);

    const { data: course, error: courseErr } = await supabase
      .from('courses')
      .insert({
        title: courseTitle,
        description: courseDescription,
        long_description: courseLongDescription,
        instructor_id: INSTRUCTOR_ID,
        status: 'published',
        difficulty: 'intermediate',
        estimated_duration_minutes: totalDuration,
        published_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (courseErr) {
      console.error(`  ERROR creating course:`, courseErr);
      continue;
    }

    console.log(`  Created course: ${course.id}`);

    for (let pIdx = 0; pIdx < partieKeys.length; pIdx++) {
      const partie = partieKeys[pIdx];
      const files = chaptersByPartie[partie];

      function toTitle(s) {
        return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      }
      const partieTitle = toTitle(partie);

      const { data: module, error: modErr } = await supabase
        .from('course_modules')
        .insert({
          course_id: course.id,
          title: partieTitle,
          description: `Partie ${pIdx + 1}`,
          order: pIdx,
        })
        .select()
        .single();

      if (modErr) {
        console.error(`  ERROR creating module "${partieTitle}":`, modErr);
        continue;
      }

      console.log(`    Created module: "${partieTitle}" (${module.id})`);

      for (let lIdx = 0; lIdx < files.length; lIdx++) {
        const file = files[lIdx];
        let json;
        try {
          json = JSON.parse(readFileSync(file.fullPath, 'utf-8'));
        } catch (e) {
          console.error(`    ERROR reading ${file.relPath}:`, e.message);
          continue;
        }

        const lessonTitle = json.metadata.titre_chapitre || basename(file.fullPath, '.json').replace(/_/g, ' ');
        const contentHtml = buildLessonContent(json);
        const readTimeSec = (json.metadata.estimated_read_time_min || 10) * 60;

        const { error: lessonErr } = await supabase
          .from('lessons')
          .insert({
            module_id: module.id,
            title: lessonTitle,
            description: json.learning_objectives?.join('; ') || null,
            content: contentHtml,
            content_type: 'text',
            duration_seconds: readTimeSec,
            order: lIdx,
            is_preview: lIdx === 0,
          });

        if (lessonErr) {
          console.error(`    ERROR creating lesson "${lessonTitle}":`, lessonErr);
        } else {
          console.log(`      Created lesson: "${lessonTitle}" (${readTimeSec}s)`);
        }
      }
    }

    console.log(`  Done: "${courseTitle}"\n`);
  }

  console.log('Seed complete!');
}

main().catch(console.error);
