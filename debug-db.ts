
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugInsert() {
    console.log('Attempting insert with NULL telegram_chat_id...');

    const payload = {
        name: 'Debug User 2',
        email: null,
        phone: null,
        telegram_chat_id: `pending_${Date.now()}`,
        notification_method: 'telegram',
        is_active: true,
        party_size: 4,
        preferred_sessions: []
    };

    const { data, error } = await supabase
        .from('umai_subscribers')
        .insert(payload)
        .select()
        .single();

    if (error) {
        console.error('Insert Error:', JSON.stringify(error, null, 2));
    } else {
        console.log('Insert Success:', data);
    }
}

debugInsert();
