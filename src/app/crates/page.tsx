import { redirect } from 'next/navigation';
import { createAdminClient, createClient } from '@/lib/supabase/server';
import { Nav } from '@/components/setdrop/shared';
import { CrateBuilder } from '@/components/setdrop/CrateBuilder';

export default async function CratesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  // Crates are curated from the DJ's library. Without one the generator can only fail
  // ("No library found"), so show the import step instead of a form that can't work.
  const { data: library } = await createAdminClient()
    .from('serato_libraries').select('id').eq('user_id', user.id).limit(1).maybeSingle();
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 56 }}>
        <CrateBuilder hasLibrary={!!library} />
      </main>
    </>
  );
}
