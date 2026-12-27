import type { Article } from '../types';
import { ARTICLES_PART_1 } from './articlesPart1';
import { ARTICLES_PART_2 } from './articlesPart2';
import { ARTICLES_PACK_TECH } from './articlesPackTech';
import { ARTICLES_PACK_SELFDEV } from './articlesPackSelfDev';
import { ARTICLES_PACK_BUSINESS } from './articlesPackBusiness';
import { ARTICLES_PACK_CULTURE } from './articlesPackCulture';
import { ARTICLES_PACK_HISTORY } from './articlesPackHistory';

export const INITIAL_ARTICLES: Article[] = [
  ...ARTICLES_PART_1,
  ...ARTICLES_PART_2,
  ...ARTICLES_PACK_TECH,
  ...ARTICLES_PACK_SELFDEV,
  ...ARTICLES_PACK_BUSINESS,
  ...ARTICLES_PACK_CULTURE,
  ...ARTICLES_PACK_HISTORY,
];
