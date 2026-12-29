ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS author_image_url text;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS author_url text;