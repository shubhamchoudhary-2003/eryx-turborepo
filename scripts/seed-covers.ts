/**
 * Renders a cover for every post that lacks one and uploads it to Sanity.
 *
 *   yarn seed:covers              # only posts with no cover
 *   yarn seed:covers --force      # re-render every post
 *   yarn seed:covers --write-svg  # also drop the SVGs in .covers/ for eyeballing
 *   yarn seed:covers --dry        # render to .covers/ only, upload nothing
 *
 * Assets are keyed by `originalFilename`, which encodes the slug and the art's
 * inputs — so a re-run reuses the uploaded asset instead of filling the media
 * library with duplicates.
 */
import { createClient } from '@sanity/client';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

import { COVER_HEIGHT, COVER_WIDTH, coverFilename, coverSvg } from './lib/cover';

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;

const FORCE = process.argv.includes('--force');
const WRITE_SVG = process.argv.includes('--write-svg');
const DRY = process.argv.includes('--dry');

if (!projectId || !dataset) {
  throw new Error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET.');
}
if (!token && !DRY) {
  throw new Error('Missing SANITY_API_WRITE_TOKEN — needed to upload assets.');
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-10-01',
  token,
  useCdn: false,
});

/** librsvg needs the higher density to keep the dashed rules crisp. */
const render = (svg: string) =>
  sharp(Buffer.from(svg), { density: 144 })
    .resize(COVER_WIDTH, COVER_HEIGHT, { fit: 'fill' })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();

type Post = {
  _id: string;
  title: string;
  slug: string;
  hasCover: boolean;
  coverFilename?: string;
  category?: string;
  /** Titles, for the display word. */
  tags?: string[];
  /** Slugs, for motif selection — the motif map is keyed by slug. */
  tagSlugs?: string[];
};

/**
 * The display word and the motif must come from the *same* tag, or you get a
 * cover reading "Performance" over a picture of servers. "Medusa" is on almost
 * every post and says nothing, so it is skipped.
 */
const GENERIC_TAGS = new Set(['medusa', 'medusa-v2', 'commerce']);

function subjectFor(post: Post) {
  const titles = post.tags ?? [];
  const slugs = post.tagSlugs ?? [];

  const index = slugs.findIndex((slug) => slug && !GENERIC_TAGS.has(slug.toLowerCase()));

  if (index === -1) {
    return { headline: post.category || 'Field notes', motifTags: slugs };
  }

  // The chosen tag leads the list, so it wins motif selection too.
  return {
    headline: titles[index] || post.category || 'Field notes',
    motifTags: [slugs[index], ...slugs.filter((_, i) => i !== index)],
  };
}

const headlineFor = (post: Post) => subjectFor(post).headline;

async function main() {
  const posts = await client.fetch<Post[]>(
    `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
      _id, title, "slug": slug.current,
      "hasCover": defined(cover.asset),
      "coverFilename": cover.asset->originalFilename,
      "category": categories[0]->title,
      "tags": tags[]->title,
      "tagSlugs": tags[]->slug.current
    }`,
  );

  // Resumable: a post already pointing at the expected filename is done, even
  // under --force. That makes a timed-out run cheap to restart.
  const targets = DRY
    ? posts
    : posts.filter((p) => {
        const expected = coverFilename(p.slug, p.category || '', subjectFor(p).headline);
        return FORCE ? p.coverFilename !== expected : !p.hasCover;
      });
  if (!targets.length) {
    console.log(`All ${posts.length} posts already have covers. Use --force to re-render.`);
    return;
  }

  const outDir = join(process.cwd(), '.covers');
  if (WRITE_SVG || DRY) mkdirSync(outDir, { recursive: true });

  // Render locally and stop — lets the art be reviewed before anything is
  // uploaded, and works without a write token.
  if (DRY) {
    for (const post of targets) {
      const label = post.category || 'Field notes';
      const { headline, motifTags } = subjectFor(post);
      const svg = coverSvg({ slug: post.slug, label, headline, tags: motifTags });
      if (WRITE_SVG) writeFileSync(join(outDir, `${post.slug}.svg`), svg);
      const png = await render(svg);
      writeFileSync(join(outDir, `${post.slug}.png`), png);
      console.log(`  ${post.slug} → .covers/${post.slug}.png (${(png.length / 1024) | 0} kB)`);
    }
    console.log(`\nRendered ${targets.length} cover(s) to .covers/. Nothing uploaded.\n`);
    return;
  }

  // One lookup instead of one per post.
  const filenames = targets.map((p) => coverFilename(p.slug, p.category || '', headlineFor(p)));
  const known = await client.fetch<{ _id: string; originalFilename: string }[]>(
    `*[_type == "sanity.imageAsset" && originalFilename in $filenames]{ _id, originalFilename }`,
    { filenames },
  );
  const byFilename = new Map(known.map((a) => [a.originalFilename, a._id]));

  let uploaded = 0;
  let reused = 0;

  for (const post of targets) {
    const label = post.category || 'Field notes';
    const { headline, motifTags } = subjectFor(post);
    const filename = coverFilename(post.slug, label, headline);
    const svg = coverSvg({ slug: post.slug, label, headline, tags: motifTags });

    if (WRITE_SVG) writeFileSync(join(outDir, `${post.slug}.svg`), svg);

    let assetId = byFilename.get(filename);

    if (!assetId) {
      const png = await render(svg);

      let asset: { _id: string } | undefined;
      for (let attempt = 1; attempt <= 4 && !asset; attempt++) {
        try {
          asset = await client.assets.upload('image', png, {
            filename,
            contentType: 'image/png',
          });
        } catch (error) {
          if (attempt === 4) throw error;
          console.warn(`  retry ${attempt}/3 for ${post.slug}: ${(error as Error).message}`);
          await new Promise((r) => setTimeout(r, attempt * 2000));
        }
      }

      assetId = asset!._id;
      byFilename.set(filename, assetId);
      uploaded++;
    } else {
      reused++;
    }

    await client
      .patch(post._id)
      .set({
        cover: {
          _type: 'imageWithAlt',
          asset: { _type: 'reference', _ref: assetId },
          alt: `Illustration for “${post.title}” — ${headline}`,
        },
      })
      .commit();

    console.log(`  ${post.slug} → ${filename}`);
  }

  console.log(`\nCovers: ${uploaded} uploaded, ${reused} reused, ${targets.length} posts patched.\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
