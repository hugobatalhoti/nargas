-- Nargas: roda uma vez no banco novo. Só quem está em "membros" lê ou escreve.
create table public.membros (email text primary key, pessoa text not null unique check (pessoa in ('hugo','cecilia','alan','bruna')));
alter table public.membros enable row level security;

create function public.minha_pessoa() returns text language sql stable security definer set search_path = '' as
$$ select pessoa from public.membros where lower(email) = lower(auth.jwt() ->> 'email') $$;

-- os dados do app, uma linha por coisa; valor nulo = apagado
create table public.estado (colecao text not null, id text not null, valor jsonb, criado timestamptz not null default now(), atualizado timestamptz not null default now(), primary key (colecao, id));
alter table public.estado enable row level security;
create policy grupo on public.estado for all to authenticated using (public.minha_pessoa() is not null) with check (public.minha_pessoa() is not null);
create function public.marcar_hora() returns trigger language plpgsql as $$ begin new.atualizado = now(); return new; end $$;
create trigger hora before update on public.estado for each row execute function public.marcar_hora();

create table public.avisos (id uuid primary key default gen_random_uuid(), de text not null, para text not null, tipo text not null check (tipo in ('roles','contas','estoque','jogos','teste')),
  titulo text not null, texto text not null, tela text not null default 'inicio', lida boolean not null default false, criado timestamptz not null default now());
alter table public.avisos enable row level security;
create policy ler on public.avisos for select to authenticated using (para = public.minha_pessoa());
create policy marcar on public.avisos for update to authenticated using (para = public.minha_pessoa()) with check (para = public.minha_pessoa());
create policy criar on public.avisos for insert to authenticated with check (de = public.minha_pessoa());

create table public.push_inscricoes (endpoint text primary key, pessoa text not null, p256dh text not null, auth text not null, criado timestamptz not null default now());
alter table public.push_inscricoes enable row level security;
create policy dono on public.push_inscricoes for all to authenticated using (pessoa = public.minha_pessoa()) with check (pessoa = public.minha_pessoa());

-- consulta leve para o plano grátis não pausar o banco
create function public.keepalive() returns int language sql as $$ select 1 $$;

alter publication supabase_realtime add table public.estado, public.avisos;

insert into public.estado (colecao, id, valor) values
  ('estoque', 'carvao', '{"id":"carvao","nome":"Carvão","qtd":0,"avisa":4}'),
  ('estoque', 'essencia', '{"id":"essencia","nome":"Essência","qtd":0,"avisa":1}'),
  ('estoque', 'papel', '{"id":"papel","nome":"Papel alumínio","qtd":0,"avisa":2}');

-- o projeto novo não libera tabelas sozinho; quem decide linha a linha são as regras acima
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.estado, public.avisos to authenticated;
grant select, insert, update, delete on public.push_inscricoes to authenticated;
grant select, insert, update, delete on public.estado, public.avisos, public.push_inscricoes, public.membros to service_role;
grant execute on function public.minha_pessoa() to authenticated;
grant execute on function public.keepalive() to anon, authenticated;
