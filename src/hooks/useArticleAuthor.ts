import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { AUTHOR_SETTING_KEY, parseAuthor } from '@/lib/articleAuthor';

export function useArticleAuthor() {
  return useQuery({
    queryKey: ['article-author'],
    queryFn: async () => {
      const { data, error } = await supabase.from('site_settings').select('id,value')
        .eq('setting_key', AUTHOR_SETTING_KEY).maybeSingle();
      if (error) throw error;
      return { id: data?.id, profile: parseAuthor(data?.value) };
    },
  });
}