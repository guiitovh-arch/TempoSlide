-- TempoSlide · Invitar a un presentador con un enlace.
-- Una invitación puede ir ligada a un presentador: quien la acepta queda vinculado a él y el presentador
-- pasa a llamarse como su cuenta (no como lo escribió el organizador). Después el enlace se revoca.
alter table public.deck_invites add column if not exists presenter_id uuid;
do $$ begin
  alter table public.deck_invites add constraint deck_invites_presenter_fk
    foreign key (presenter_id, deck_id) references public.deck_presenters (id, deck_id) on delete cascade;
exception when duplicate_object then null; end $$;

create or replace function public.accept_deck_invite(t uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare d uuid; p uuid;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  select deck_id, presenter_id into d, p from deck_invites where token = t and not revoked and expires_at > now();
  if d is null then raise exception 'Invitación caducada o revocada'; end if;
  insert into deck_members (deck_id, user_id, name, avatar_url)
  values (d, auth.uid(), jwt_name(), coalesce(auth.jwt() -> 'user_metadata' ->> 'custom_avatar', auth.jwt() -> 'user_metadata' ->> 'avatar_url'))
  on conflict do nothing;
  if p is not null and not exists (select 1 from deck_presenters where deck_id = d and user_id = auth.uid()) then
    update deck_presenters set user_id = auth.uid(), name = left(jwt_name(), 60) where id = p and user_id is null;
    if found then update deck_invites set revoked = true where token = t; end if;
  end if;
  return d;
end $$;
revoke execute on function public.accept_deck_invite(uuid) from public, anon;
grant execute on function public.accept_deck_invite(uuid) to authenticated;
