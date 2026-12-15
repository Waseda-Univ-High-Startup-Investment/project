import { stripVTControlCharacters } from 'node:util';

export function parsePreviewUrl(output) {
  const url = stripVTControlCharacters(output).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  return url && new URL(url).port !== '0' ? url : undefined;
}
