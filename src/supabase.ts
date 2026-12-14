import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://znovondkmiddqucfxmqu.supabase.co';
const supabaseKey = 'sb_publishable_sF3EnOLinnmQVnQvbAykyg_Jg0FhwNn'; 

export const supabase = createClient(supabaseUrl, supabaseKey);