const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://zjrkerdahlwafxqflycl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqcmtlcmRhaGx3YWZ4cWZseWNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1NDUwMDIsImV4cCI6MjA3NjEyMTAwMn0.sU4y_siLPQPmVG4Dyoy87afc9GwiyjoI6A0szaYqBEA';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const tables = [
    'safety_observations',
    'daily_training_talks',
    'induction_trainings',
    'safety_advisor_trainings',
    'special_trainings',
    'pep_talks',
    'stop_work_orders',
    'first_aid_cases',
    'dangerous_occurrences',
    'good_practices',
    'near_miss_reports',
    'sic_meetings'
];

async function testFetch() {
    console.log("Checking tables...");
    for (const table of tables) {
        const { data, error } = await supabase.from(table).select('*').limit(2);
        if (error) {
            console.log(`Table ${table} error:`, error.message);
        } else {
            console.log(`Table ${table} has ${data.length} recent rows.`);
            if (data.length > 0) {
                console.log(`  Sample:`, data[0]);
            }
        }
    }
}

testFetch();
