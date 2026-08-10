/**
 * Studio icons, re-exported from one place.
 *
 * `@sanity/icons` v5 dropped its barrel export — the root module now only
 * exposes `{ Icon, icons }`, and each icon is its own subpath module. The
 * package's type declarations still advertise the old named exports, so
 * importing them from the root typechecks cleanly and then fails at bundle
 * time. Keeping the subpath imports here means that trap is sprung once.
 */
export { BillIcon } from '@sanity/icons/Bill';
export { BlockContentIcon } from '@sanity/icons/BlockContent';
export { BlockquoteIcon } from '@sanity/icons/Blockquote';
export { BulbOutlineIcon } from '@sanity/icons/BulbOutline';
export { DocumentTextIcon } from '@sanity/icons/DocumentText';
export { HelpCircleIcon } from '@sanity/icons/HelpCircle';
export { ImageIcon } from '@sanity/icons/Image';
export { ImagesIcon } from '@sanity/icons/Images';
export { RocketIcon } from '@sanity/icons/Rocket';
export { SplitHorizontalIcon } from '@sanity/icons/SplitHorizontal';
export { SplitVerticalIcon } from '@sanity/icons/SplitVertical';
export { StarIcon } from '@sanity/icons/Star';
export { TagIcon } from '@sanity/icons/Tag';
export { ThLargeIcon } from '@sanity/icons/ThLarge';
export { TrendUpwardIcon } from '@sanity/icons/TrendUpward';
export { UsersIcon } from '@sanity/icons/Users';
