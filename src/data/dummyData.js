export const dummyPlans = [
  { _id: "p1", name: "Monthly Basic", durationDays: 30, price: 1200 },
  { _id: "p2", name: "Quarterly Pro", durationDays: 90, price: 3200 },
  { _id: "p3", name: "Annual Fit", durationDays: 365, price: 10000 },
];

export const dummyMembers = [
  {
    _id: "m1",
    name: "Aman Verma",
    phone: "9876543210",
    planId: "p1",
    planName: "Monthly Basic",
    status: "Active",
    feeStatus: "Paid",
    expiryDate: "2027-01-10",
  },
  {
    _id: "m2",
    name: "Priya Sharma",
    phone: "9812345678",
    planId: "p2",
    planName: "Quarterly Pro",
    status: "Active",
    feeStatus: "Due",
    expiryDate: "2026-12-22",
  },
];

export const dummyStats = {
  totalMembers: 48,
  activeMembers: 41,
  expiringSoon: 5,
  monthlyRevenue: 54200,
};