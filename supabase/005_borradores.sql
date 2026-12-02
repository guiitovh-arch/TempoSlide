-- TempoSlide · Crear presentaciones en grupo.
-- Un borrador es una presentación con data.draft = { templateId, topic, audience, tone }.
-- Cada aporte es una fila de public.slides (notes = lo que quiere contar, plan_seconds = su tiempo, presenter_id = su autor).
-- En un borrador, cualquier miembro puede añadir y borrar SUS aportes (los de su presentador vinculado).
create or replace function public.is_draft(d uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from decks where id = d and data ? 'draft')
$$;
create or replace function public.is_my_presenter(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from deck_presenters where id = p and user_id = auth.uid())
$$;

drop policy if exists crear on public.slides;
create policy crear on public.slides for insert to authenticated with check (
  public.is_deck_owner(deck_id)
  or (public.is_deck_member(deck_id) and public.is_draft(deck_id) and public.is_my_presenter(presenter_id))
);
drop policy if exists borrar on public.slides;
create policy borrar on public.slides for delete to authenticated using (
  public.is_deck_owner(deck_id)
  or (public.is_draft(deck_id) and public.is_my_presenter(presenter_id))
);
