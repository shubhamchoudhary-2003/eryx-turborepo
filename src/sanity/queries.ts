import { groq } from 'next-sanity';

/**
 * GROQ replacements for Payload's `payload.find({ depth: 3 })`.
 *
 * Two projection conventions keep the existing components working unchanged:
 *   - `"slug": slug.current` — components treat `slug` as a plain string.
 *   - references are dereferenced inline, the way `depth` used to.
 */

const imageFields = groq`asset, alt, caption, hotspot, crop`;

const seoFields = groq`seo { metaTitle, metaDescription, metaImage { ${imageFields} } }`;

/** Card-level projection for a case study, used by workGrid and /work. */
const caseStudyCard = groq`
  _id,
  title,
  "slug": slug.current,
  client,
  year,
  category,
  tagline,
  summary,
  accentColor,
  metrics[]{ label, value },
  cover { ${imageFields} }
`;

const postCard = groq`
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  cover { ${imageFields} },
  categories[]->{ _id, title, "slug": slug.current }
`;

const serviceCard = groq`
  _id,
  number,
  title,
  "slug": slug.current,
  tagline,
  description
`;

const pricingPlanFields = groq`
  _id,
  title,
  subtitle,
  price,
  priceNote,
  features[]{ label },
  cta,
  featured,
  order
`;

/**
 * Page layout. Every block that referenced another collection in Payload is
 * dereferenced here, so block components stay synchronous.
 *
 * `blogList` in "latest" mode pulls up to 12 posts; the component slices to the
 * block's own `limit`. GROQ slices must be constant, hence the fixed 12.
 */
/** Portable Text, with every embedded reference and asset resolved. */
const portableText = groq`
  ...,
  _type == "imageWithAlt" => { ${imageFields} },
  markDefs[]{
    ...,
    _type == "internalLink" => {
      "reference": reference->{ _type, "slug": slug.current }
    }
  }
`;

const layoutProjection = groq`
  layout[]{
    ...,
    _type == "servicesGrid" => {
      services[]->{ ${serviceCard} }
    },
    _type == "workGrid" => {
      caseStudies[]->{ ${caseStudyCard} }
    },
    _type == "testimonialBlock" => {
      testimonial->{ _id, quote, authorName, authorRole, company }
    },
    _type == "pricingTable" => {
      plans[]->{ ${pricingPlanFields} }
    },
    _type == "blogList" => {
      posts[]->{ ${postCard} },
      "latest": *[_type == "post" && defined(slug.current) && defined(publishedAt)]
        | order(publishedAt desc)[0...12]{ ${postCard} }
    },
    _type == "mediaBlock" => {
      media { ${imageFields} }
    },
    _type == "richText" => {
      content[]{ ${portableText} }
    },
    _type == "imageText" => {
      image { ${imageFields} },
      body[]{ ${portableText} },
      ctas[]{ label, href }
    },
    _type == "cards" => {
      items[]{ ..., icon { ${imageFields} }, link { label, href } }
    },
    _type == "faq" => {
      items[]{ _key, question, answer[]{ ${portableText} } }
    },
    _type == "teamGrid" => {
      "members": select(
        count(members) > 0 => members[]->{ _id, name, role, bio, avatar { ${imageFields} } },
        *[_type == "teamMember"] | order(order asc)[0...12]{
          _id, name, role, bio, avatar { ${imageFields} }
        }
      )
    }
  }
`;

export const pageBySlugQuery = groq`
  *[_type == "page" && slug.current == $slug][0]{
    _id,
    title,
    "slug": slug.current,
    excerpt,
    ${seoFields},
    ${layoutProjection}
  }
`;

export const pageSlugsQuery = groq`
  *[_type == "page" && defined(slug.current) && slug.current != "home"]{
    "slug": slug.current
  }
`;

// ---------- Singletons -------------------------------------------------------

export const headerQuery = groq`
  *[_type == "header"][0]{
    links[]{ number, label, href },
    cta
  }
`;

export const footerQuery = groq`
  *[_type == "footer"][0]{
    tagline,
    columns[]{ title, links[]{ label, href } },
    copyright
  }
`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0]{
    siteName,
    tagline,
    contactEmail,
    location,
    bookingNote,
    socials[]{ label, "url": href },
    theme
  }
`;

// ---------- Blog -------------------------------------------------------------

/**
 * `$cat` / `$tag` are slugs, or `""` for "no filter" — which is what Payload's
 * conditionally-built `where` object did.
 */
/** Shared filter for every post listing. Empty `$cat`/`$tag` means "no filter". */
const postFilter = groq`
  _type == "post"
  && defined(slug.current)
  && ($cat == "" || $cat in categories[]->slug.current)
  && ($tag == "" || $tag in tags[]->slug.current)
`;

/**
 * Paginated rather than capped: the old fixed `[0...50]` slice silently dropped
 * posts once the library outgrew it.
 */
export const postsQuery = groq`
  *[${postFilter}] | order(publishedAt desc)[$start...$end]{
    ${postCard}
  }
`;

export const postsCountQuery = groq`count(*[${postFilter}])`;

export const categoriesQuery = groq`
  *[_type == "category" && defined(slug.current)] | order(title asc)[0...50]{
    _id, title, "slug": slug.current, description,
    "count": count(*[_type == "post" && references(^._id)])
  }
`;

export const categoryBySlugQuery = groq`
  *[_type == "category" && slug.current == $slug][0]{
    _id, title, "slug": slug.current, description, ${seoFields}
  }
`;

export const tagBySlugQuery = groq`
  *[_type == "tag" && slug.current == $slug][0]{
    _id, title, "slug": slug.current
  }
`;

export const tagsQuery = groq`
  *[_type == "tag" && defined(slug.current) && count(*[_type == "post" && references(^._id)]) > 0]
  | order(title asc)[0...100]{
    _id, title, "slug": slug.current,
    "count": count(*[_type == "post" && references(^._id)])
  }
`;

export const postBySlugQuery = groq`
  *[_type == "post" && slug.current == $slug][0]{
    _id,
    _updatedAt,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    updatedAt,
    body[]{ ${portableText} },
    faq[]{ _key, question, answer },
    cover { ${imageFields} },
    ${seoFields},
    authors[]->{ _id, name, bio, avatar { ${imageFields} } },
    categories[]->{ _id, title, "slug": slug.current },
    tags[]->{ _id, title, "slug": slug.current }
  }
`;

/**
 * Related reading. Scored by shared tags first, then shared category, so a
 * cluster of posts on one topic links itself together without hand-curation.
 */
export const relatedPostsQuery = groq`
  *[
    _type == "post"
    && defined(slug.current)
    && slug.current != $slug
  ]{
    ${postCard},
    "score": count((tags[]->slug.current)[@ in $tags]) * 2
           + count((categories[]->slug.current)[@ in $cats])
  } | order(score desc, publishedAt desc)[0...3]
`;

export const postSlugsQuery = groq`
  *[_type == "post" && defined(slug.current)].slug.current
`;

export const postsForFeedQuery = groq`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...50]{
    title, "slug": slug.current, excerpt, publishedAt, updatedAt, _updatedAt
  }
`;

// ---------- Work -------------------------------------------------------------

export const caseStudiesQuery = groq`
  *[_type == "caseStudy" && defined(slug.current)] | order(year desc, title asc)[0...50]{
    ${caseStudyCard}
  }
`;

export const caseStudyBySlugQuery = groq`
  *[_type == "caseStudy" && slug.current == $slug][0]{
    ${caseStudyCard},
    _createdAt,
    _updatedAt,
    url,
    scope,
    timeline,
    brief,
    tags[]{ label },
    ${seoFields},
    body[]{
      ...,
      _type == "mediaBlock" => { media { ${imageFields} } },
      _type == "richText" => { content[]{ ${portableText} } }
    }
  }
`;

// ---------- Lists ------------------------------------------------------------

export const servicesQuery = groq`
  *[_type == "service" && defined(slug.current)] | order(number asc)[0...50]{
    ${serviceCard},
    capabilities[]{ label },
    deliverables[]{ label },
    pattern,
    icon { ${imageFields} }
  }
`;

export const pricingPlansQuery = groq`
  *[_type == "pricingPlan"] | order(order asc)[0...20]{ ${pricingPlanFields} }
`;

export const teamMembersQuery = groq`
  *[_type == "teamMember"] | order(order asc)[0...50]{
    _id, name, role, bio, avatar { ${imageFields} }, links[]{ label, href }
  }
`;

// ---------- Sitemap ----------------------------------------------------------

export const sitemapQuery = groq`{
  "pages": *[_type == "page" && defined(slug.current) && seo.noindex != true]{
    "slug": slug.current, "lastmod": coalesce(updatedAt, _updatedAt)
  },
  "posts": *[_type == "post" && defined(slug.current) && seo.noindex != true]
    | order(publishedAt desc){
      "slug": slug.current, "lastmod": coalesce(updatedAt, _updatedAt)
    },
  "caseStudies": *[_type == "caseStudy" && defined(slug.current) && seo.noindex != true]{
    "slug": slug.current, "lastmod": _updatedAt
  },
  "categories": *[_type == "category" && defined(slug.current)
    && count(*[_type == "post" && references(^._id)]) > 0]{
      "slug": slug.current,
      "lastmod": *[_type == "post" && references(^._id)] | order(_updatedAt desc)[0]._updatedAt
    },
  "tags": *[_type == "tag" && defined(slug.current)
    && count(*[_type == "post" && references(^._id)]) > 0]{
      "slug": slug.current,
      "lastmod": *[_type == "post" && references(^._id)] | order(_updatedAt desc)[0]._updatedAt
    },
  "postCount": count(*[_type == "post" && defined(slug.current) && seo.noindex != true])
}`;

// ---------- AI-crawler surfaces ----------------------------------------------

/** Index used by /llms.txt — titles, paths and one-line summaries. */
export const llmsIndexQuery = groq`{
  "posts": *[_type == "post" && defined(slug.current) && seo.noindex != true]
    | order(publishedAt desc){
      title, "slug": slug.current, excerpt, publishedAt,
      "categories": categories[]->title
    },
  "pages": *[_type == "page" && defined(slug.current) && seo.noindex != true]{
    title, "slug": slug.current, "excerpt": seo.metaDescription
  },
  "caseStudies": *[_type == "caseStudy" && defined(slug.current)]{
    title, "slug": slug.current, "excerpt": summary
  },
  "services": *[_type == "service" && defined(slug.current)] | order(number asc){
    title, "slug": slug.current, "excerpt": tagline
  }
}`;

/** Full bodies for /llms-full.txt and the `.md` variants. */
export const llmsFullQuery = groq`
  *[_type == "post" && defined(slug.current) && seo.noindex != true]
  | order(publishedAt desc){
    title, "slug": slug.current, excerpt, publishedAt, updatedAt,
    "categories": categories[]->title,
    "tags": tags[]->title,
    "authors": authors[]->name,
    faq[]{ question, answer },
    body[]{ ${portableText} }
  }
`;
