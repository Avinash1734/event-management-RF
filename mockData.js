const INITIAL_EVENT_DATA = {
  name: "Emotions Lab @ NMACC",
  date: "2026-07-15",
  venue: "Nita Mukesh Ambani Cultural Centre (NMACC), Mumbai",
  description: "A specialized experiential learning session for children from various NGOs, designed to explore emotional intelligence and creative expression through immersive art and science exhibits.",
  targetChildrenCount: 150,
  sessions: [
    { id: "s1", time: "09:30 AM - 11:00 AM", name: "Session 1: Creative Art & Emotional Mapping", location: "Art House, Floor 2", lead: "Ananya Sharma" },
    { id: "s2", time: "11:30 AM - 01:00 PM", name: "Session 2: Sensory Light & Sound Lab", location: "Black Box Theatre", lead: "Rohan Varma" },
    { id: "s3", time: "02:00 PM - 03:30 PM", name: "Session 3: Interactive Storytelling", location: "Studio Theatre", lead: "Priya Nair" }
  ]
};

const INITIAL_NGOs = [
  {
    id: "ngo-1",
    name: "Teach India",
    coordinator: "Rajesh Malhotra",
    mobile: "+91 98765 43210",
    address: "Dharavi Community Centre, Sector 3, Mumbai",
    committedChildren: 40,
    actualChildren: 36,
    status: "Arrived",
    notes: "Requires wheelchair-accessible bus entry."
  },
  {
    id: "ngo-2",
    name: "Akanksha Foundation",
    coordinator: "Sunita Deshmukh",
    mobile: "+91 98234 56789",
    address: "Lalbagh Municipal School, Parel, Mumbai",
    committedChildren: 30,
    actualChildren: 29,
    status: "Arrived",
    notes: "Food preference: 5 children with gluten allergy."
  },
  {
    id: "ngo-3",
    name: "Pratham",
    coordinator: "Vikram Sen",
    mobile: "+91 99345 67890",
    address: "Khar Danda Primary School, Khar West, Mumbai",
    committedChildren: 35,
    actualChildren: 30,
    status: "En Route to NMACC",
    notes: "Running 10 minutes late due to traffic at Bandra junction."
  },
  {
    id: "ngo-4",
    name: "Magic Bus",
    coordinator: "Karan Johar",
    mobile: "+91 97123 45678",
    address: "Majiwada Municipal School, Thane West, Mumbai",
    committedChildren: 45,
    actualChildren: 23,
    status: "En Route to NGO",
    notes: "Lower turnout than expected due to heavy rains in Thane region."
  }
];

const INITIAL_BUSES = [
  {
    id: "bus-1",
    name: "Bus A",
    licensePlate: "MH-01-AL-4203",
    driverName: "Ram Singh",
    driverContact: "+91 90123 45678",
    volunteerName: "Amit Patel",
    volunteerContact: "+91 91234 56789",
    assignedNgoId: "ngo-1",
    status: "Arrived", // 'Scheduled' | 'En Route to NGO' | 'En Route to NMACC' | 'Arrived' | 'Completed'
    lastUpdated: "10:15 AM"
  },
  {
    id: "bus-2",
    name: "Bus B",
    licensePlate: "MH-02-BG-8819",
    driverName: "Vijay Yadav",
    driverContact: "+91 90234 56789",
    volunteerName: "Neha Gupta",
    volunteerContact: "+91 92345 67890",
    assignedNgoId: "ngo-2",
    status: "Arrived",
    lastUpdated: "10:28 AM"
  },
  {
    id: "bus-3",
    name: "Bus C",
    licensePlate: "MH-03-CK-5544",
    driverName: "Sanjay Dutt",
    driverContact: "+91 90345 67890",
    volunteerName: "Rahul Sharma",
    volunteerContact: "+91 93456 78901",
    assignedNgoId: "ngo-3",
    status: "En Route to NMACC",
    lastUpdated: "10:45 AM"
  },
  {
    id: "bus-4",
    name: "Bus D",
    licensePlate: "MH-04-DM-1122",
    driverName: "Surendra Kadam",
    driverContact: "+91 90456 78901",
    volunteerName: "Sneha Nair",
    volunteerContact: "+91 94567 89012",
    assignedNgoId: "ngo-4",
    status: "En Route to NGO",
    lastUpdated: "10:50 AM"
  }
];

const INITIAL_CONTACTS = [
  { id: "c1", name: "Suresh Prabhu", role: "Transport Head", department: "Logistics", phone: "+91 98111 22233", email: "suresh.prabhu@reliance.com" },
  { id: "c2", name: "Meera Nair", role: "Security Coordinator", department: "NMACC Security", phone: "+91 98222 33344", email: "meera.nair@nmacc.com" },
  { id: "c3", name: "Chef Harish", role: "F&B Manager", department: "Grand Catering Co.", phone: "+91 98333 44455", email: "harish@grandcatering.in" },
  { id: "c4", name: "Alok Mehta", role: "Venue Operations", department: "NMACC Ops", phone: "+91 98444 55566", email: "alok.mehta@nmacc.com" },
  { id: "c5", name: "Divya Tejas", role: "Volunteer Lead", department: "Reliance Foundation", phone: "+91 98555 66677", email: "divya.tejas@reliancefoundation.org" },
  { id: "c6", name: "Dr. Sandeep", role: "Medical Officer", department: "Reliance Foundation Hospital", phone: "+91 98666 77788", email: "medical.support@reliance.com" }
];

const INITIAL_CHECKLISTS = [
  {
    category: "Planning",
    items: [
      { id: "pl-1", task: "Obtain child safeguarding & photography consent forms from all NGOs", checked: true },
      { id: "pl-2", task: "Register and book rooms at NMACC (Art House, Black Box, Studio)", checked: true },
      { id: "pl-3", task: "Onboard 25 internal volunteers and assign duty slots", checked: true },
      { id: "pl-4", task: "Coordinate emergency medical standby with Kokilaben Hospital / RF medical unit", checked: true }
    ]
  },
  {
    category: "Safety & Transport",
    items: [
      { id: "tr-1", task: "Verify RTO registration, fitness certificate, and driver background checks", checked: true },
      { id: "tr-2", task: "Verify presence of emergency first aid kit & working fire extinguishers on all buses", checked: true },
      { id: "tr-3", task: "Equip volunteers with contact card lists & RFID/manual check-in rosters", checked: true },
      { id: "tr-4", task: "Notify NMACC gates for dedicated bus parking slots", checked: false }
    ]
  },
  {
    category: "Food & Beverages",
    items: [
      { id: "fb-1", task: "Finalize dietary preferences (Veg-only, peanut-free, gluten-free requests)", checked: true },
      { id: "fb-2", task: "Set up hygiene station outside the dining hall", checked: false },
      { id: "fb-3", task: "Review water dispenser setup at NMACC corridors", checked: false }
    ]
  },
  {
    category: "Execution & Closure",
    items: [
      { id: "ex-1", task: "Setup check-in desk at NMACC entrance lobby", checked: false },
      { id: "ex-2", task: "Group children by color bands for session identification", checked: false },
      { id: "ex-3", task: "Collect feedback forms from NGO coordinators before departure", checked: false },
      { id: "ex-4", task: "Final reconciliation of Committed vs. Actual turnout for dashboard report", checked: false }
    ]
  }
];

const INITIAL_DOS_AND_DONTS = {
  dos: [
    "Always wear your Reliance Foundation coordinator badge.",
    "Verify the headcount before starting the bus from the pickup point AND before returning.",
    "Ensure each bus has at least two assigned volunteers.",
    "Report any medical or safety incidents immediately to Dr. Sandeep (Medical Officer).",
    "Double check food allergens prior to meal distribution."
  ],
  donts: [
    "Do not allow children to leave NMACC venue areas unescorted by a volunteer.",
    "Do not share pictures containing children's faces on external social media channels (strictly follow child privacy policies).",
    "Do not alter the designated bus routes without permission from the Transport Head.",
    "Do not distribute external snacks that are not approved by the F&B catering manager."
  ]
};

// Export to window object for frontend SPA access
window.INITIAL_EVENT_DATA = INITIAL_EVENT_DATA;
window.INITIAL_NGOs = INITIAL_NGOs;
window.INITIAL_BUSES = INITIAL_BUSES;
window.INITIAL_CONTACTS = INITIAL_CONTACTS;
window.INITIAL_CHECKLISTS = INITIAL_CHECKLISTS;
window.INITIAL_DOS_AND_DONTS = INITIAL_DOS_AND_DONTS;
