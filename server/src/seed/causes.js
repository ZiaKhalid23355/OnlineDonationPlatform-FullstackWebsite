// Starting content for the platform: 15 causes across 5 categories.
// Images and videos live in client/public/media and are served by the site.

const media = (slug) => ({ image: `/media/causes/${slug}-1280.webp`, video: `/media/video/${slug}.mp4` });

export const SEED_CAUSES = [
  {
    slug: "plant-trees",
    title: "Plant Trees",
    category: "Environment",
    summary: "Reforest cleared land with native trees that store carbon and bring wildlife back.",
    story:
      "Every tree we plant is a native species, grown in a local nursery and planted by community crews who are paid for their work. We return to every site for three years to replace saplings that don't make it.\n\nA €10 gift plants and protects about four trees. Larger gifts fund nursery space and the tools that let a crew restore a full hectare in a season.",
    goal: 12000,
    featured: true,
    ...media("plant-trees"),
  },
  {
    slug: "clean-water",
    title: "Clean Water Access",
    category: "Environment",
    summary: "Bring safe drinking water to remote villages with wells, filters and repair training.",
    story:
      "Too many families still walk hours each day for water that isn't safe to drink. We drill boreholes, install household filters and train local technicians so the water keeps flowing after we leave.\n\nEvery project is handed over to a village water committee that collects a small maintenance fund, so repairs never depend on outside help.",
    goal: 15000,
    featured: true,
    ...media("clean-water"),
  },
  {
    slug: "ocean-wildlife",
    title: "Ocean & Wildlife Conservation",
    category: "Environment",
    summary: "Clean up coastlines and protect the marine species that depend on them.",
    story:
      "Volunteer teams remove tonnes of plastic and lost fishing gear from beaches and reefs every month. What we collect is sorted, recycled where possible and logged so we can trace pollution back to its sources.\n\nDonations also support turtle-nest patrols and the rescue of injured seabirds along the coast.",
    goal: 9000,
    ...media("ocean-wildlife"),
  },
  {
    slug: "clean-cities",
    title: "City Cleanliness",
    category: "Environment",
    summary: "Fund neighbourhood clean-ups, recycling points and greener public spaces.",
    story:
      "Clean streets change how a neighbourhood feels. We organise monthly clean-up days, install recycling stations in busy areas and turn neglected corners into small community gardens.\n\nYour gift pays for equipment, waste collection and the plants and benches that make public spaces worth spending time in.",
    goal: 5000,
    ...media("clean-cities"),
  },
  {
    slug: "blood-donation",
    title: "Blood Donation Drives",
    category: "Health",
    summary: "Run blood drives that keep hospital supplies stocked when they're needed most.",
    story:
      "One donation of blood can help save up to three lives, but hospital stocks run low every summer and holiday season. We run mobile blood drives in schools, offices and town squares, working with licensed health partners.\n\nFunds cover the mobile units, refreshments for donors and outreach that brings first-time donors through the door.",
    goal: 4000,
    ...media("blood-donation"),
  },
  {
    slug: "medical-camps",
    title: "Medical Camps",
    category: "Health",
    summary: "Provide free check-ups, medicines and referrals in underserved areas.",
    story:
      "Our weekend medical camps bring volunteer doctors, nurses and pharmacists to places without a nearby clinic. In a single day a camp can see hundreds of patients for check-ups, screenings and basic treatment.\n\nPatients who need more care are referred to partner hospitals, and we follow up to make sure they get there.",
    goal: 10000,
    ...media("medical-camps"),
  },
  {
    slug: "mental-health",
    title: "Mental Health Services",
    category: "Health",
    summary: "Make counselling and support groups free for people who can't afford them.",
    story:
      "Mental health care is often the first thing people go without when money is tight. We fund sessions with licensed counsellors, run peer support groups and train teachers to spot when a student is struggling.\n\nEvery session is confidential, and nobody is turned away because they can't pay.",
    goal: 8000,
    ...media("mental-health"),
  },
  {
    slug: "orphanages",
    title: "Orphanages",
    category: "Community",
    summary: "Support children's homes with meals, care staff and everyday essentials.",
    story:
      "We partner with registered children's homes to cover the basics that keep a home running: nutritious meals, clothing, health check-ups and trained care staff.\n\nBeyond the essentials, gifts fund homework clubs, sports and the small celebrations that make a home feel like one.",
    goal: 7000,
    ...media("orphanages"),
  },
  {
    slug: "sponsor-education",
    title: "Sponsor Education",
    category: "Education",
    summary: "Cover school fees, uniforms and tutoring so bright students can stay in school.",
    story:
      "For many families, school fees are the reason a child leaves education early. Our scholarships cover fees, uniforms, exam costs and after-school tutoring for students who would otherwise drop out.\n\nScholars are matched with a mentor and supported through to graduation, not just for a single year.",
    goal: 14000,
    ...media("sponsor-education"),
  },
  {
    slug: "school-supplies",
    title: "School Supplies",
    category: "Education",
    summary: "Fill backpacks with books, stationery and learning tools for the new term.",
    story:
      "A full backpack on the first day of school makes a real difference to a child's confidence. We buy supplies in bulk from local shops and pack them with volunteers ahead of each term.\n\n€25 fills one backpack with notebooks, pens, a geometry set, a reading book and a water bottle.",
    goal: 3000,
    ...media("school-supplies"),
  },
  {
    slug: "feed-the-homeless",
    title: "Feed the Homeless",
    category: "Community",
    summary: "Serve hot, nutritious meals and connect people with shelter and support.",
    story:
      "Our evening food runs serve hot meals to people sleeping rough, every night of the year. Outreach workers travel with each run to offer blankets, hygiene kits and a route into housing support.\n\n€5 provides a hot meal and a warm drink for one person.",
    goal: 6000,
    ...media("feed-the-homeless"),
  },
  {
    slug: "shelter-construction",
    title: "Shelter Construction",
    category: "Community",
    summary: "Build safe, weather-proof homes for families living without secure shelter.",
    story:
      "We build simple, durable homes with local builders and the families who will live in them. Each home has a solid roof, a raised floor and a safe place to cook.\n\nBuilding with local materials keeps costs down and leaves the community with the skills to repair and extend their homes.",
    goal: 20000,
    ...media("shelter-construction"),
  },
  {
    slug: "community-kitchens",
    title: "Community Kitchens",
    category: "Community",
    summary: "Run shared kitchens where neighbours cook, eat and learn together.",
    story:
      "Community kitchens are open to everyone: families on tight budgets, older people living alone and anyone who wants company over a meal. Volunteers cook with surplus food donated by local shops, so very little goes to waste.\n\nThe kitchens also run cooking classes on healthy eating on a small budget.",
    goal: 5000,
    ...media("community-kitchens"),
  },
  {
    slug: "support-ngos",
    title: "Support Local NGOs",
    category: "Community",
    summary: "Give small grassroots organisations the funding and tools to grow their impact.",
    story:
      "Small local organisations often know exactly what their communities need but lack the funding to act. We give them small grants, training in fundraising and reporting, and shared tools they couldn't afford alone.\n\nEvery grant is reviewed against clear outcomes, and results are shared openly with donors.",
    goal: 8000,
    ...media("support-ngos"),
  },
  {
    slug: "disaster-relief",
    title: "Disaster Relief",
    category: "Emergency",
    summary: "Get food, water, shelter and medical aid to families in the first days after a disaster.",
    story:
      "When floods, earthquakes or storms strike, the first 72 hours matter most. We keep emergency supplies ready to move and work with local responders who are already on the ground.\n\nOnce the emergency passes, we stay to help families rebuild homes and livelihoods.",
    goal: 25000,
    featured: true,
    ...media("disaster-relief"),
  },
];
