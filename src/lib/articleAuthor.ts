import { z } from 'zod';

export const AUTHOR_SETTING_KEY = 'article_author';
const localized = z.object({ en: z.string().optional(), fr: z.string().optional(), sw: z.string().optional(), rn: z.string().optional() });
const schema = z.object({
  name: z.string(), image: z.string(), url: z.string(), role: localized, bio: localized,
});
export type AuthorProfile = z.infer<typeof schema>;
export const DEFAULT_AUTHOR: AuthorProfile = {
  name: 'Advaxe Ndayisènga', image: '/advaxe-profile.jpeg', url: '', role: {}, bio: {},
};
export function parseAuthor(value?: string | null): AuthorProfile {
  try {
    const result = schema.safeParse(JSON.parse(value ?? 'null'));
    return result.success ? result.data : DEFAULT_AUTHOR;
  } catch { return DEFAULT_AUTHOR; }
}
export function localizedAuthor(profile: AuthorProfile, lang: string) {
  return {
    author: profile.name, author_image_url: profile.image, author_url: profile.url,
    author_role: profile.role[lang] ?? profile.role.en ?? '',
    author_bio: profile.bio[lang] ?? profile.bio.en ?? '',
  };
}