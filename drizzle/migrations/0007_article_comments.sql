CREATE TABLE public.article_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.article_comments(id) ON DELETE CASCADE,
  author_name text NOT NULL CHECK (char_length(trim(author_name)) BETWEEN 1 AND 80),
  body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX article_comments_article_idx ON public.article_comments(article_id, created_at);
GRANT SELECT, INSERT ON public.article_comments TO anon;
GRANT SELECT, INSERT, DELETE ON public.article_comments TO authenticated;
GRANT ALL ON public.article_comments TO service_role;
ALTER TABLE public.article_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read comments on published articles" ON public.article_comments FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.articles a WHERE a.id = article_id AND a.status = 'published'));
CREATE POLICY "Post comments on published articles" ON public.article_comments FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.articles a WHERE a.id = article_id AND a.status = 'published')
    AND (parent_id IS NULL OR EXISTS (SELECT 1 FROM public.article_comments p WHERE p.id = parent_id AND p.article_id = article_comments.article_id)));
CREATE POLICY "Admins delete comments" ON public.article_comments FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));