import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Reply, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

type Comment = { id: string; parent_id: string | null; author_name: string; body: string; created_at: string };

const T: Record<string, Record<string, string>> = {
  en: { title: 'Comments', name: 'Your name', msg: 'Write a comment…', send: 'Post comment', reply: 'Reply', cancel: 'Cancel', none: 'Be the first to comment.', sent: 'Comment posted', replyTo: 'Reply to' },
  fr: { title: 'Commentaires', name: 'Votre nom', msg: 'Écrire un commentaire…', send: 'Publier', reply: 'Répondre', cancel: 'Annuler', none: 'Soyez le premier à commenter.', sent: 'Commentaire publié', replyTo: 'Répondre à' },
  sw: { title: 'Maoni', name: 'Jina lako', msg: 'Andika maoni…', send: 'Tuma', reply: 'Jibu', cancel: 'Ghairi', none: 'Kuwa wa kwanza kutoa maoni.', sent: 'Maoni yametumwa', replyTo: 'Jibu' },
  rn: { title: 'Ivyiyumviro', name: 'Izina ryawe', msg: 'Andika iciyumviro…', send: 'Rungika', reply: 'Ishura', cancel: 'Reka', none: 'Ba uwa mbere gutanga iciyumviro.', sent: 'Iciyumviro carungitswe', replyTo: 'Ishura' },
};

function CommentForm({ articleId, parentId, onDone, t }: { articleId: string; parentId?: string; onDone?: () => void; t: Record<string, string> }) {
  const qc = useQueryClient();
  const [name, setName] = useState(() => localStorage.getItem('advaxe-comment-name') ?? '');
  const [body, setBody] = useState('');
  const send = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('article_comments').insert({ article_id: articleId, parent_id: parentId ?? null, author_name: name.trim(), body: body.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      localStorage.setItem('advaxe-comment-name', name.trim());
      setBody(''); toast({ title: t.sent }); onDone?.();
      qc.invalidateQueries({ queryKey: ['comments', articleId] });
    },
    onError: () => toast({ title: 'Error', variant: 'destructive' }),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); if (name.trim() && body.trim()) send.mutate(); };
  return (
    <form onSubmit={submit} className="space-y-3">
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} maxLength={80} required aria-label={t.name} />
      <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={t.msg} maxLength={2000} rows={parentId ? 2 : 4} required aria-label={t.msg} />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={send.isPending}>{t.send}</Button>
        {onDone && <Button type="button" size="sm" variant="ghost" onClick={onDone}>{t.cancel}</Button>}
      </div>
    </form>
  );
}

export default function ArticleComments({ articleId }: { articleId: string }) {
  const { lang } = useLanguage();
  const t = T[lang] ?? T.en;
  const qc = useQueryClient();
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const { data: comments = [] } = useQuery({
    queryKey: ['comments', articleId],
    queryFn: async () => (await supabase.from('article_comments').select('id,parent_id,author_name,body,created_at').eq('article_id', articleId).order('created_at')).data as Comment[] ?? [],
  });
  const { data: isAdmin } = useQuery({
    queryKey: ['is-admin'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;
      const { data } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
      return !!data;
    },
  });
  const remove = async (id: string) => {
    if (!confirm('Delete?')) return;
    await supabase.from('article_comments').delete().eq('id', id);
    qc.invalidateQueries({ queryKey: ['comments', articleId] });
  };
  const children = (id: string | null) => comments.filter((c) => c.parent_id === id);
  const render = (c: Comment, depth: number): JSX.Element => (
    <li key={c.id} className={depth ? 'ml-4 border-l border-border pl-4 sm:ml-8' : ''}>
      <div className="py-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold">{c.author_name}</span>
          <span className="text-muted-foreground">· {new Date(c.created_at).toLocaleDateString(lang)}</span>
        </div>
        <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed">{c.body}</p>
        <div className="mt-2 flex gap-3">
          <button type="button" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"><Reply className="h-3.5 w-3.5" />{t.reply}</button>
          {isAdmin && <button type="button" onClick={() => remove(c.id)} aria-label="Delete" className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>}
        </div>
        {replyTo === c.id && <div className="mt-3"><CommentForm articleId={articleId} parentId={c.id} onDone={() => setReplyTo(null)} t={t} /></div>}
      </div>
      {children(c.id).length > 0 && <ul>{children(c.id).map((r) => render(r, depth + 1))}</ul>}
    </li>
  );
  return (
    <section className="mt-12 border-t border-border pt-8" aria-label={t.title}>
      <h2 className="mb-6 flex items-center gap-2 text-2xl font-semibold"><MessageSquare className="h-5 w-5 text-primary" />{t.title} <span className="text-base text-muted-foreground">({comments.length})</span></h2>
      <CommentForm articleId={articleId} t={t} />
      {comments.length ? <ul className="mt-6 divide-y divide-border">{children(null).map((c) => render(c, 0))}</ul> : <p className="mt-6 text-muted-foreground">{t.none}</p>}
    </section>
  );
}
