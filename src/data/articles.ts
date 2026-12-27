import type { Article } from '../types';
import { ARTICLES_PART_1 } from './articlesPart1';
import { ARTICLES_PART_2 } from './articlesPart2';

export const INITIAL_ARTICLES: Article[] = [...ARTICLES_PART_1, ...ARTICLES_PART_2];
