// ===========================
// WLK Supabase Integration
// ===========================
const SUPABASE_URL = 'https://kulibehbzfsexgigvdyd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt1bGliZWhiemZzZXhnaWd2ZHlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNDk3MzMsImV4cCI6MjA5MjkyNTczM30.sOjEoCyIwlRsCjk2x6FenAwH4P7iR1Kqo6-p0L3lir0';

// All order writes go through the edge function (see paystack-init).
function wlkApi(body) {
  return fetch(SUPABASE_URL + '/functions/v1/paystack-init', {
    method: 'POST',
    keepalive: true, // lets the request finish if the page navigates away
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY },
    body: JSON.stringify(body)
  }).then(function(res) { return res.json(); });
}
