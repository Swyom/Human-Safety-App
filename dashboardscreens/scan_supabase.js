const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://zjrkerdahlwafxqflycl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqcmtlcmRhaGx3YWZ4cWZseWNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA1NDUwMDIsImV4cCI6MjA3NjEyMTAwMn0.sU4y_siLPQPmVG4Dyoy87afc9GwiyjoI6A0szaYqBEA';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const expectedTables = [
    'employee_details',
    'registered',
    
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

async function scanDatabase() {
    console.log("Scanning Supabase tables...");
    const existingTables = {};
    const missingTables = [];

    for (const table of expectedTables) {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
            console.log(`[X] Table '${table}' does not exist or access denied (${error.message})`);
            missingTables.push(table);
        } else {
            console.log(`[✓] Table '${table}' exists.`);
            if (data.length > 0) {
                existingTables[table] = Object.keys(data[0]);
                console.log(`    Columns: ${Object.keys(data[0]).join(', ')}`);
            } else {
                existingTables[table] = []; // Empty but exists
                console.log(`    (Table is empty, cannot infer columns)`);
                
                // try an insert to get schema error maybe? or just leave empty
            }
        }
    }
    
    console.log("\n--- JSON OUTPUT ---");
    console.log(JSON.stringify({ existingTables, missingTables }, null, 2));
}

scanDatabase();
