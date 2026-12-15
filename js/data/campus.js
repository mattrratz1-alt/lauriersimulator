/**
 * Curated Wilfrid Laurier University — Waterloo campus data.
 * Coordinates from OpenStreetMap (© OSM contributors). Unofficial fan project.
 */
window.LAURIER_CAMPUS = {
  name: "Wilfrid Laurier University",
  shortName: "Laurier",
  mascot: "Golden Hawks",
  city: "Waterloo, Ontario",
  center: { lat: 43.4732, lng: -80.5281 },
  /** Soft playable bounds for Street View / map focus */
  bounds: {
    north: 43.4764,
    south: 43.4695,
    east: -80.5205,
    west: -80.5332,
  },
  defaultPov: { heading: 210, pitch: 0 },
  faculties: [
    "Arts",
    "Science",
    "Lazaridis School of Business & Economics",
    "Music",
    "Education",
    "Graduate Studies",
    "Social Work",
    "Undeclared / Exploring",
  ],
  buildings: [
    {
      id: "fncc",
      code: "FNCC",
      name: "Fred Nichols Campus Centre",
      lat: 43.4734634,
      lng: -80.5288381,
      blurb:
        "The social heart of Waterloo campus — concourse, Solarium, 24-hour lounge, and student services under one roof.",
      tags: ["hub", "food", "student-life"],
    },
    {
      id: "library",
      code: "LIB",
      name: "Laurier Library",
      lat: 43.4728736,
      lng: -80.5299644,
      blurb:
        "Six floors of stacks, quiet corners, and group rooms. A classic Lock-in destination during midterms.",
      tags: ["study", "library"],
    },
    {
      id: "lazaridis",
      code: "LH",
      name: "Lazaridis Hall",
      lat: 43.4751045,
      lng: -80.5295034,
      blurb:
        "Home of the Lazaridis School — glass atrium, bright study terraces, and late-night energy before exams.",
      tags: ["business", "study"],
    },
    {
      id: "bricker",
      code: "BA",
      name: "Bricker Academic Building",
      lat: 43.4726832,
      lng: -80.5264799,
      blurb:
        "Lecture halls and quiet hallway study nooks spanning multiple floors of Bricker.",
      tags: ["academic"],
    },
    {
      id: "dawb",
      code: "DAWB",
      name: "Dr. Alvin Woods Building",
      lat: 43.4733246,
      lng: -80.5294297,
      blurb:
        "Arts classrooms and offices beside the Campus Centre — easy to find, hard to leave between classes.",
      tags: ["academic", "arts"],
    },
    {
      id: "peters",
      code: "P",
      name: "Frank C. Peters Building",
      lat: 43.4736649,
      lng: -80.5306167,
      blurb:
        "Business and economics classrooms with intimate study rooms tucked among the floors.",
      tags: ["academic", "business"],
    },
    {
      id: "schlegel",
      code: "SB",
      name: "Schlegel Building",
      lat: 43.4732544,
      lng: -80.5302728,
      blurb:
        "Entrepreneurship and social innovation live here — bright atrium seating for group projects.",
      tags: ["academic", "innovation"],
    },
    {
      id: "science",
      code: "N",
      name: "Science Building",
      lat: 43.4732744,
      lng: -80.5252663,
      blurb:
        "Labs, lecture theatres, and open study tables that buzz between chem and bio labs.",
      tags: ["science", "study"],
    },
    {
      id: "alumni",
      code: "AH",
      name: "Alumni Hall",
      lat: 43.4729617,
      lng: -80.5284222,
      blurb:
        "A campus landmark for performances, ceremonies, and big Laurier gatherings.",
      tags: ["events"],
    },
    {
      id: "music",
      code: "M",
      name: "Savvas Chamberlain Music Building",
      lat: 43.47235,
      lng: -80.52755,
      blurb:
        "Practice studios, rehearsal rooms, and the soundtrack of Waterloo campus.",
      tags: ["music"],
    },
    {
      id: "athletic",
      code: "AC",
      name: "Athletic Complex",
      lat: 43.47455,
      lng: -80.52485,
      blurb:
        "Home turf for Golden Hawks athletics — courts, training spaces, and game-day energy.",
      tags: ["athletics"],
    },
    {
      id: "regina",
      code: "R",
      name: "202 Regina Street",
      lat: 43.47535,
      lng: -80.52655,
      blurb:
        "A Waterloo campus academic building on Regina — handy for classes on the north side.",
      tags: ["academic"],
    },
    {
      id: "welcome",
      code: "WC",
      name: "Welcome Centre",
      lat: 43.47305,
      lng: -80.52835,
      blurb:
        "Tour meet-up spot and first-stop orientation for future Golden Hawks.",
      tags: ["welcome"],
    },
    {
      id: "dining",
      code: "DH",
      name: "Fresh Food Company (Dining Hall)",
      lat: 43.47255,
      lng: -80.52895,
      blurb:
        "Residence dining — refuel between lectures without leaving the campus block.",
      tags: ["food"],
    },
  ],
  passport: [
    {
      id: "stamp-fncc",
      buildingId: "fncc",
      title: "Hang out in the Campus Centre",
      hint: "Find the concourse and soak up the traffic.",
    },
    {
      id: "stamp-library",
      buildingId: "library",
      title: "Lock in at the Library",
      hint: "Stand outside Laurier Library and claim your study stamp.",
    },
    {
      id: "stamp-lazaridis",
      buildingId: "lazaridis",
      title: "Visit Lazaridis Hall",
      hint: "Walk up to the glass atrium on University Avenue.",
    },
    {
      id: "stamp-bricker",
      buildingId: "bricker",
      title: "Find Bricker Academic",
      hint: "Locate BA on the east side of campus.",
    },
    {
      id: "stamp-science",
      buildingId: "science",
      title: "Tour the Science Building",
      hint: "Head toward the Science Building labs.",
    },
    {
      id: "stamp-alumni",
      buildingId: "alumni",
      title: "Stand by Alumni Hall",
      hint: "Snap the landmark near the Campus Centre.",
    },
    {
      id: "stamp-athletic",
      buildingId: "athletic",
      title: "Cheer the Golden Hawks",
      hint: "Reach the Athletic Complex.",
    },
    {
      id: "stamp-music",
      buildingId: "music",
      title: "Hear the Music Building",
      hint: "Find the Savvas Chamberlain Music Building.",
    },
    {
      id: "stamp-schlegel",
      buildingId: "schlegel",
      title: " innovate at Schlegel",
      hint: "Visit the Schlegel atrium area.",
    },
    {
      id: "stamp-peters",
      buildingId: "peters",
      title: "Pass through Peters",
      hint: "Locate the Frank C. Peters Building.",
    },
    {
      id: "stamp-dawb",
      buildingId: "dawb",
      title: "Walk DAWB",
      hint: "Find Dr. Alvin Woods Building.",
    },
    {
      id: "stamp-dining",
      buildingId: "dining",
      title: "Grab a meal",
      hint: "Visit the Fresh Food Company dining area.",
    },
  ],
  missions: [
    {
      id: "story-orientation",
      tab: "Story",
      title: "Orientation Day",
      description:
        "Start at the Welcome Centre vibe, then walk to the Fred Nichols Campus Centre and Library.",
      steps: ["welcome", "fncc", "library"],
    },
    {
      id: "story-business",
      tab: "Story",
      title: "Lazaridis Loop",
      description: "Tour Peters, Schlegel, and Lazaridis Hall on the west side.",
      steps: ["peters", "schlegel", "lazaridis"],
    },
    {
      id: "race-east",
      tab: "Races",
      title: "East Campus Dash",
      description: "Race from Bricker Academic to the Science Building to the Athletic Complex.",
      steps: ["bricker", "science", "athletic"],
    },
    {
      id: "hunt-arts",
      tab: "Hunts",
      title: "Arts & Music Hunt",
      description: "Collect stamps at DAWB, Alumni Hall, and the Music Building.",
      steps: ["dawb", "alumni", "music"],
    },
    {
      id: "daily-study",
      tab: "Daily",
      title: "Study Circuit",
      description: "Hit three classic study spots before the day ends.",
      steps: ["library", "lazaridis", "bricker"],
    },
  ],
  facts: [
    "Laurier’s Waterloo campus sits on one large city block — classes, residences, and food are almost always a short walk apart.",
    "The Golden Hawk became Laurier’s athletic identity after the university’s renaming in 1973.",
    "Lazaridis Hall opened in 2016 and anchors the Lazaridis School of Business and Economics.",
    "The Fred Nichols Campus Centre concourse is one of the busiest indoor crossroads on campus.",
    "Laurier began as the Evangelical Lutheran Seminary of Canada in 1911 before becoming Waterloo Lutheran University, then Wilfrid Laurier University.",
    "Waterloo campus is home to faculties of Arts, Science, Music, Education, and the Lazaridis School.",
    "The Solarium in the Campus Centre is a quieter, light-filled alternative to the loud concourse.",
    "Laurier shares the Waterloo Region with the University of Waterloo — the two campuses are a short walk or bus ride apart.",
  ],
};

/** Fix typo in passport title without rewriting whole array mid-edit */
(function fixStampTitle() {
  const s = window.LAURIER_CAMPUS.passport.find((p) => p.id === "stamp-schlegel");
  if (s) s.title = "Innovate at Schlegel";
})();
