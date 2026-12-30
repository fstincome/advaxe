import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LANGUAGES, Lang } from '@/contexts/LanguageContext';
import { AUTHOR_SETTING_KEY, DEFAULT_AUTHOR } from '@/lib/articleAuthor';
import { useArticleAuthor } from '@/hooks/useArticleAuthor';
import { toast } from '@/hooks/use-toast';
import MediaPicker from './MediaPicker';

export default function AuthorProfileEditor({ onClose }: { onClose: () => void }) {
  const { data, isLoading, error } = useArticleAuthor();
  const [profile, setProfile] = useState(DEFAULT_AUTHOR);
  const [lang, setLang] = useState<Lang>('en');
  const queryClient = useQueryClient();
  useEffect(() => { if (data) setProfile(data.profile); }, [data]);
  const save = useMutation({
    mutationFn: async () => {
      const payload = { value: JSON.stringify(profile), is_public: true };
      const { error } = data?.id
        ? await supabase.from('site_settings').update(payload).eq('id', data.id)
        : await supabase.from('site_settings').insert({ ...payload, setting_key: AUTHOR_SETTING_KEY });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['article-author'] });
      toast({ title: 'Profil enregistré', description: 'Ce profil s’applique à toutes les publications.' });
    },
    onError: () => toast({ title: 'Impossible d’enregistrer le profil', variant: 'destructive' }),
  });
  const input = 'w-full border border-input bg-background px-3 py-2 text-sm';
  return <section className="max-w-3xl space-y-5">
    <button onClick={onClose} className="text-sm text-primary">Toutes les publications</button>
    <div><h2 className="text-lg font-semibold">Profil de l’auteur</h2>
      <p className="text-sm text-muted-foreground">Un seul profil pour tous les articles, existants et futurs. Les modifications n’affectent pas votre photo dans le menu du site.</p></div>
    {error ? <p role="alert">Impossible de charger le profil. Réessayez en rouvrant cet écran.</p> : isLoading ? <p>Chargement…</p> :
    <form className="dashboard-card space-y-4" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
      <label className="block space-y-1 text-sm">Nom de l’auteur<input required className={input} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
      <div className="space-y-2"><p className="text-sm">Photo de l’auteur</p><MediaPicker value={profile.image} accept="image/*" onChange={(image) => setProfile({ ...profile, image })} /></div>
      <label className="block space-y-1 text-sm">Lien du profil<input type="url" className={input} value={profile.url} onChange={(e) => setProfile({ ...profile, url: e.target.value })} /></label>
      <div className="flex gap-2">{LANGUAGES.map(({ code }) => <button type="button" key={code} onClick={() => setLang(code)} className={`lang-badge ${lang === code ? 'lang-badge-active' : ''}`}>{code.toUpperCase()}</button>)}</div>
      <label className="block space-y-1 text-sm">Rôle / fonction ({lang.toUpperCase()})<input className={input} value={profile.role[lang] ?? ''} onChange={(e) => setProfile({ ...profile, role: { ...profile.role, [lang]: e.target.value } })} /></label>
      <label className="block space-y-1 text-sm">Courte biographie ({lang.toUpperCase()})<textarea rows={5} className={input} value={profile.bio[lang] ?? ''} onChange={(e) => setProfile({ ...profile, bio: { ...profile.bio, [lang]: e.target.value } })} /></label>
      <button disabled={save.isPending} className="btn-primary text-sm">{save.isPending ? 'Enregistrement…' : 'Enregistrer pour tous les articles'}</button>
    </form>}
  </section>;
}