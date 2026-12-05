grant insert on public.talqerin_ai_messages to authenticated;
drop policy if exists "Users add own TALQERIN AI user messages" on public.talqerin_ai_messages;
create policy "Users add own TALQERIN AI user messages"
on public.talqerin_ai_messages for insert to authenticated
with check ((select auth.uid()) = owner_id and role = 'user' and exists (
 select 1 from public.talqerin_ai_conversations c where c.id = conversation_id and c.owner_id = (select auth.uid())
));
