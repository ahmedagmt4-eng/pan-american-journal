-- Secure editorial workflow schema. Apply in Supabase SQL Editor.
create extension if not exists pgcrypto;
create type public.user_role as enum ('author','editor','reviewer','admin');
create type public.submission_status as enum ('draft','submitted','technical_check','editorial_assessment','under_review','revision_required','revision_submitted','accepted','rejected','copyediting','production','published','withdrawn','incomplete');
create type public.review_recommendation as enum ('accept','minor_revision','major_revision','reject');
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, full_name text not null default '', affiliation text, country text, orcid text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.user_roles (user_id uuid not null references auth.users(id) on delete cascade, role public.user_role not null default 'author', granted_by uuid references auth.users(id), created_at timestamptz not null default now(), primary key(user_id,role));
create table public.submissions (id uuid primary key default gen_random_uuid(), submission_number bigint generated always as identity unique, corresponding_author_id uuid not null references auth.users(id), title text not null, abstract text not null, article_type text not null, keywords text[] not null default '{}', status public.submission_status not null default 'draft', editor_id uuid references auth.users(id), submitted_at timestamptz not null default now(), updated_at timestamptz not null default now(), decision_due_at timestamptz, created_at timestamptz not null default now());
create table public.submission_authors (id uuid primary key default gen_random_uuid(), submission_id uuid not null references public.submissions(id) on delete cascade, author_user_id uuid references auth.users(id), full_name text not null, email text not null, affiliation text, country text, orcid text, author_order int not null, is_corresponding boolean not null default false, created_at timestamptz not null default now(), unique(submission_id,author_order));
create table public.submission_files (id uuid primary key default gen_random_uuid(), submission_id uuid not null references public.submissions(id) on delete cascade, uploaded_by uuid not null references auth.users(id), storage_path text not null unique, file_name text not null, mime_type text, file_size bigint not null check(file_size>0), file_role text not null check(file_role in ('main_manuscript','supplementary','cover_letter','revision','review_attachment')), version int not null default 1, created_at timestamptz not null default now());
create table public.review_assignments (id uuid primary key default gen_random_uuid(), submission_id uuid not null references public.submissions(id) on delete cascade, reviewer_id uuid not null references auth.users(id), assigned_by uuid not null references auth.users(id), status text not null default 'invited' check(status in ('invited','accepted','declined','completed','cancelled')), invited_at timestamptz not null default now(), due_at timestamptz, responded_at timestamptz, unique(submission_id,reviewer_id));
create table public.reviews (id uuid primary key default gen_random_uuid(), assignment_id uuid not null unique references public.review_assignments(id) on delete cascade, recommendation public.review_recommendation, confidential_comments text, author_comments text, strengths text, weaknesses text, ethics_concerns text, completed_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.editorial_decisions (id uuid primary key default gen_random_uuid(), submission_id uuid not null references public.submissions(id) on delete cascade, editor_id uuid not null references auth.users(id), decision public.submission_status not null check(decision in ('revision_required','accepted','rejected')), decision_letter text not null, created_at timestamptz not null default now());
create table public.audit_logs (id bigint generated always as identity primary key, actor_id uuid references auth.users(id), submission_id uuid references public.submissions(id) on delete set null, action text not null, details jsonb not null default '{}', created_at timestamptz not null default now());
create index submissions_author_idx on public.submissions(corresponding_author_id,created_at desc);
create index submissions_status_idx on public.submissions(status,updated_at desc);
create index assignments_reviewer_idx on public.review_assignments(reviewer_id,status);
create index files_submission_idx on public.submission_files(submission_id,created_at desc);
create function public.has_role(_uid uuid,_role public.user_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_uid and role=_role) $$;
create function public.is_editor_or_admin(_uid uuid) returns boolean language sql stable security definer set search_path=public as $$ select public.has_role(_uid,'editor') or public.has_role(_uid,'admin') $$;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_authors enable row level security;
alter table public.submission_files enable row level security;
alter table public.review_assignments enable row level security;
alter table public.reviews enable row level security;
alter table public.editorial_decisions enable row level security;
alter table public.audit_logs enable row level security;
create policy "profiles self or editorial" on public.profiles for select using (id=auth.uid() or public.is_editor_or_admin(auth.uid()));
create policy "profile self update" on public.profiles for update using (id=auth.uid()) with check(id=auth.uid());
create policy "role self read" on public.user_roles for select using (user_id=auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "authors create own submission" on public.submissions for insert with check(corresponding_author_id=auth.uid());
create policy "authors view own and editors all" on public.submissions for select using(corresponding_author_id=auth.uid() or public.is_editor_or_admin(auth.uid()) or exists(select 1 from public.review_assignments ra where ra.submission_id=id and ra.reviewer_id=auth.uid()));
create policy "authors update own incomplete or revision" on public.submissions for update using(corresponding_author_id=auth.uid() and status in ('draft','revision_required')) with check(corresponding_author_id=auth.uid());
create policy "editors update submissions" on public.submissions for update using(public.is_editor_or_admin(auth.uid())) with check(public.is_editor_or_admin(auth.uid()));
create policy "authors manage own author list" on public.submission_authors for all using(exists(select 1 from public.submissions s where s.id=submission_id and s.corresponding_author_id=auth.uid()) or public.is_editor_or_admin(auth.uid())) with check(exists(select 1 from public.submissions s where s.id=submission_id and s.corresponding_author_id=auth.uid()) or public.is_editor_or_admin(auth.uid()));
create policy "file metadata owner editor reviewer" on public.submission_files for select using(exists(select 1 from public.submissions s where s.id=submission_id and (s.corresponding_author_id=auth.uid() or public.is_editor_or_admin(auth.uid()))) or exists(select 1 from public.review_assignments ra where ra.submission_id=submission_id and ra.reviewer_id=auth.uid() and ra.status in ('accepted','completed')));
create policy "authors add own file metadata" on public.submission_files for insert with check(uploaded_by=auth.uid() and exists(select 1 from public.submissions s where s.id=submission_id and s.corresponding_author_id=auth.uid()));
create policy "editors manage assignments" on public.review_assignments for all using(public.is_editor_or_admin(auth.uid())) with check(public.is_editor_or_admin(auth.uid()));
create policy "reviewer view own assignments" on public.review_assignments for select using(reviewer_id=auth.uid());
create policy "reviewer update own assignment" on public.review_assignments for update using(reviewer_id=auth.uid()) with check(reviewer_id=auth.uid());
create policy "reviewer manage own review" on public.reviews for all using(exists(select 1 from public.review_assignments ra where ra.id=assignment_id and ra.reviewer_id=auth.uid()) or public.is_editor_or_admin(auth.uid())) with check(exists(select 1 from public.review_assignments ra where ra.id=assignment_id and ra.reviewer_id=auth.uid()) or public.is_editor_or_admin(auth.uid()));
create policy "editors decisions" on public.editorial_decisions for all using(public.is_editor_or_admin(auth.uid())) with check(public.is_editor_or_admin(auth.uid()));
create policy "audit visible to admins" on public.audit_logs for select using(public.has_role(auth.uid(),'admin'));
-- Private bucket: manuscript PDFs/DOCX are never publicly readable.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('manuscripts','manuscripts',false,20971520,array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']) on conflict(id) do nothing;
create policy "authors upload into own folder" on storage.objects for insert to authenticated with check(bucket_id='manuscripts' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "authors and editors read permitted files" on storage.objects for select to authenticated using(bucket_id='manuscripts' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_editor_or_admin(auth.uid()) or exists(select 1 from public.review_assignments ra join public.submission_files sf on sf.submission_id=ra.submission_id where sf.storage_path=name and ra.reviewer_id=auth.uid() and ra.status='accepted')));
create policy "authors update own files" on storage.objects for update to authenticated using(bucket_id='manuscripts' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='manuscripts' and (storage.foldername(name))[1]=auth.uid()::text);
-- Bootstrap the first admin manually after creating the account:
-- insert into public.user_roles(user_id,role) values ('AUTH-USER-UUID','admin');
-- Create author profile and default author role when a user registers.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,full_name) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''));
 insert into public.user_roles(user_id,role) values(new.id,'author');
 return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Prevent authors from assigning themselves editorial decisions or changing workflow states.
create function public.guard_submission_changes() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if public.is_editor_or_admin(auth.uid()) then return new; end if;
 if tg_op='INSERT' then
   if new.corresponding_author_id<>auth.uid() or new.editor_id is not null or new.status not in ('draft','submitted') then
     raise exception 'Authors may only create their own draft or submitted manuscripts';
   end if;
 else
   if old.corresponding_author_id<>auth.uid() or new.corresponding_author_id<>old.corresponding_author_id or new.editor_id is distinct from old.editor_id then
     raise exception 'Authors cannot change manuscript ownership or editorial assignment';
   end if;
   if new.status is distinct from old.status and new.status not in ('draft','revision_submitted','withdrawn') then
     raise exception 'Authors cannot set editorial decision statuses';
   end if;
 end if;
 return new;
end; $$;
create trigger guard_submission_changes before insert or update on public.submissions for each row execute function public.guard_submission_changes();
