// Adds 20 sample events through the API, using the admin login from .env.
// Dates are set relative to today, so they are always in the future.
// Titles use real artists and tournaments; dates, venues and prices are illustrative sample data.
const API = process.env.API_URL ?? 'http://localhost:4000';
const EMAIL = process.env.ADMIN_EMAIL ?? 'admin@example.com';
const PASSWORD = process.env.ADMIN_PASSWORD ?? 'admin123';

const inDays = (days, hour = 19) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

const events = [
  // ---- Concerts ----
  { code: 'CON-001', name: 'Karan Aujla Live', venue: 'EKA Arena, Ahmedabad', category: 'concert', days: 21, ticketPrice: 2999, seatsAvailable: 800 },
  { code: 'CON-002', name: 'Diljit Dosanjh Live', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'concert', days: 35, ticketPrice: 4999, seatsAvailable: 1500 },
  { code: 'CON-003', name: 'Arijit Singh Live', venue: 'DY Patil Stadium, Mumbai', category: 'concert', days: 49, ticketPrice: 3499, seatsAvailable: 1200 },
  { code: 'CON-004', name: 'AP Dhillon Live', venue: 'Palace Grounds, Bengaluru', category: 'concert', days: 63, ticketPrice: 2499, seatsAvailable: 900 },
  { code: 'CON-005', name: 'Shreya Ghoshal Live', venue: 'HITEX Exhibition Centre, Hyderabad', category: 'concert', days: 77, ticketPrice: 1999, seatsAvailable: 700 },

  // ---- Sports ----
  { code: 'SPO-001', name: 'IPL: Mumbai Indians vs Chennai Super Kings', venue: 'Wankhede Stadium, Mumbai', category: 'sports', days: 100, hour: 19, ticketPrice: 1800, seatsAvailable: 600 },
  { code: 'SPO-002', name: 'IPL: Royal Challengers vs Kolkata Knight Riders', venue: 'M. Chinnaswamy Stadium, Bengaluru', category: 'sports', days: 104, ticketPrice: 1500, seatsAvailable: 500 },
  { code: 'SPO-003', name: 'IPL: Gujarat Titans vs Rajasthan Royals', venue: 'Narendra Modi Stadium, Ahmedabad', category: 'sports', days: 108, ticketPrice: 1200, seatsAvailable: 800 },
  { code: 'SPO-004', name: 'India vs Australia, T20 International', venue: 'Eden Gardens, Kolkata', category: 'sports', days: 42, ticketPrice: 2500, seatsAvailable: 700 },
  { code: 'SPO-005', name: 'ISL: Mumbai City FC vs Bengaluru FC', venue: 'Mumbai Football Arena', category: 'sports', days: 28, hour: 20, ticketPrice: 600, seatsAvailable: 450 },

  // ---- Conferences ----
  { code: 'CNF-001', name: 'Great Indian Developer Summit', venue: 'Bangalore International Centre', category: 'conference', days: 30, hour: 9, ticketPrice: 4500, seatsAvailable: 300 },
  { code: 'CNF-002', name: 'Nasscom Technology & Leadership Forum', venue: 'Jio World Convention Centre, Mumbai', category: 'conference', days: 56, hour: 9, ticketPrice: 7500, seatsAvailable: 250 },
  { code: 'CNF-003', name: 'Startup Mahakumbh', venue: 'Bharat Mandapam, New Delhi', category: 'conference', days: 70, hour: 10, ticketPrice: 1500, seatsAvailable: 400 },
  { code: 'CNF-004', name: 'Google I/O Extended Ahmedabad', venue: 'GLS University, Ahmedabad', category: 'conference', days: 24, hour: 10, ticketPrice: 499, seatsAvailable: 200 },
  { code: 'CNF-005', name: 'India Mobile Congress', venue: 'Yashobhoomi, New Delhi', category: 'conference', days: 90, hour: 9, ticketPrice: 3000, seatsAvailable: 350 },

  // ---- Theatre ----
  { code: 'THE-001', name: 'Mughal-E-Azam: The Musical', venue: 'NCPA Jamshed Bhabha Theatre, Mumbai', category: 'theatre', days: 18, ticketPrice: 2500, seatsAvailable: 120 },
  { code: 'THE-002', name: 'Tumhari Amrita', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', days: 26, hour: 20, ticketPrice: 800, seatsAvailable: 60 },
  { code: 'THE-003', name: 'Dance Like a Man', venue: 'Kamani Auditorium, Delhi', category: 'theatre', days: 40, hour: 19, ticketPrice: 700, seatsAvailable: 80 },
  { code: 'THE-004', name: 'Taj Express: The Bollywood Musical', venue: 'Tagore Theatre, Ahmedabad', category: 'theatre', days: 52, ticketPrice: 1200, seatsAvailable: 100 },
  { code: 'THE-005', name: 'Hamlet', venue: 'Ranga Shankara, Bengaluru', category: 'theatre', days: 66, hour: 19, ticketPrice: 600, seatsAvailable: 70 },
];

async function call(path, method, body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

const login = await call('/api/auth/login', 'POST', { email: EMAIL, password: PASSWORD });
if (login.status !== 200) {
  console.error('Admin login failed:', login.data.error ?? login.status);
  process.exit(1);
}

for (const { days, hour, ...event } of events) {
  const res = await call('/api/events', 'POST', { ...event, startsAt: inDays(days, hour) }, login.data.token);
  const note = res.status === 201 ? 'added' : res.status === 409 ? 'already exists, skipped' : `FAILED: ${res.data.error}`;
  console.log(`${event.code}  ${event.name}  ->  ${note}`);
}