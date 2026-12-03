DROP POLICY "Post comments on published articles" ON public.article_comments;
CREATE POLICY "Post comments on published articles" ON public.article_comments FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.articles a WHERE a.id = article_id AND a.status = 'published'));