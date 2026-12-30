import { describe, expect, it } from 'vitest';
import { DEFAULT_AUTHOR, localizedAuthor, parseAuthor } from './articleAuthor';

describe('shared article author', () => {
  it('uses the existing portrait before a shared profile is saved', () => {
    expect(parseAuthor(null).image).toBe('/advaxe-profile.jpeg');
  });
  it('applies the same saved photo and name in every language', () => {
    const profile = parseAuthor(JSON.stringify({ ...DEFAULT_AUTHOR, name: 'Auteur', image: '/photo.jpg' }));
    for (const lang of ['en', 'fr', 'sw', 'rn']) {
      expect(localizedAuthor(profile, lang).author_image_url).toBe('/photo.jpg');
      expect(localizedAuthor(profile, lang).author).toBe('Auteur');
    }
  });
  it('localizes the biography and falls back to English only when absent', () => {
    const profile = { ...DEFAULT_AUTHOR, bio: { en: 'English bio', fr: 'Bio française', sw: '' } };
    expect(localizedAuthor(profile, 'fr').author_bio).toBe('Bio française');
    expect(localizedAuthor(profile, 'rn').author_bio).toBe('English bio');
    expect(localizedAuthor(profile, 'sw').author_bio).toBe('');
  });
});