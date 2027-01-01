create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select current_setting('test.user_id')::uuid$$;
grant usage on schema auth to authenticated;
\i supabase/schema.sql
\i supabase/schema.sql
grant select,insert,update,delete on profiles,likes,private_contacts to authenticated;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into profiles(id,nickname,gender,seeking_gender,age,region,height_cm,height_tier,silhouette_type,physique_bucket,pokemon_id,pokemon_name,pokemon_sync_rate,sub_cluster,feature_vector)
select id,'tester','female','all',25,'서울',163,1,1,'h1_s1',25,'피카츄',90,'cute',array_fill(0::float8,array[10]) from auth.users;
insert into private_contacts(user_id,contact_type,contact_value) select id,'instagram','@test' from auth.users;
do $$
declare n int;
begin
  foreach n in array array[120,129,231,250] loop
    begin
      update profiles set height_cm=n;
      raise exception 'Invalid height accepted %',n;
    exception when check_violation then
      assert sqlerrm like '%profiles_height_cm_check%';
    end;
  end loop;
  update profiles set height_cm=130;
  update profiles set height_cm=230;
  update profiles set height_cm=163;
end $$;
set role authenticated;
set test.user_id='00000000-0000-0000-0000-000000000001';
do $$
declare a uuid:=auth.uid(); b uuid:='00000000-0000-0000-0000-000000000002';
begin
 assert (select count(*) from profiles)=1;
 assert (select count(*) from get_recommended_matches())=1;
 insert into likes values(a,b);
 assert (select count(*) from private_contacts)=1;
 perform set_config('test.user_id',b::text,true);
 insert into likes values(b,a);
 assert (select count(*) from private_contacts)=2;
 assert (select count(*) from get_mutual_matches())=1;
 update profiles set is_active=false where id=b;
 assert (select count(*) from private_contacts)=1;
 update profiles set is_active=true where id=b;
 insert into reports(actor,target,reason) values(b,a,'test');
 insert into blocks values(b,a);
 assert (select count(*) from private_contacts)=1;
 perform set_config('test.user_id',a::text,true);
 assert (select count(*) from private_contacts)=1;
 assert (select count(*) from get_mutual_matches())=0;
 perform public.delete_my_account();
end $$;
reset role;
do $$ begin
 assert (select count(*) from profiles)=1;
 assert (select count(*) from private_contacts)=1;
 assert not exists(select from likes);
end $$;
