const express = require('express');
const FormListing = require('../models/FormListing');
const auth = require('../middleware/auth');

const router = express.Router();

const STARTER_FORMS = [
  {
    title: 'SSC Combined Graduate Level (CGL) & CHSL Examinations',
    category: 'govt-exam',
    department: 'Staff Selection Commission (SSC)',
    eligibility: '12th Pass (CHSL) / Graduate (CGL)',
    lastDate: 'Check SSC Calendar',
    officialUrl: 'https://ssc.gov.in/',
    isNew: true,
  },
  {
    title: 'SSC Constable (GD) & Sub-Inspector Recruitment',
    category: 'govt-exam',
    department: 'Staff Selection Commission (SSC)',
    eligibility: '10th Pass (GD) / Graduate (SI)',
    lastDate: 'Check SSC Portal',
    officialUrl: 'https://ssc.gov.in/',
    isNew: true,
  },
  {
    title: 'JEE (Main) Online Application & Correction Portal',
    category: 'admission',
    department: 'National Testing Agency (NTA)',
    eligibility: '10+2 / Appearing with Physics, Chemistry, Maths',
    lastDate: 'Check NTA Schedule',
    officialUrl: 'https://jeemain.nta.nic.in/',
    isNew: true,
  },
  {
    title: 'NTA Common Entrance & University Admissions',
    category: 'admission',
    department: 'National Testing Agency (NTA)',
    eligibility: '12th Pass / Graduate (Exam-specific)',
    lastDate: 'Check NTA Portal',
    officialUrl: 'https://nta.ac.in/',
    isNew: false,
  },
  {
    title: 'National Scholarship Portal (NSP) — Fresh & Renewal',
    category: 'scholarship',
    department: 'Ministry of Electronics & IT / Education',
    eligibility: 'Pre-Matric, Post-Matric & Merit Schemes (OTR Required)',
    lastDate: 'Check Scheme Dates on NSP',
    officialUrl: 'https://scholarships.gov.in/',
    isNew: true,
  },
  {
    title: 'NSP One Time Registration (OTR) & Student Services',
    category: 'scholarship',
    department: 'National Scholarship Portal (NSP)',
    eligibility: 'Aadhaar-based 14-digit OTR for all NSP schemes',
    lastDate: 'Open Year-Round',
    officialUrl: 'https://scholarships.gov.in/Students',
    isNew: false,
  },
];

// GET /api/forms?category=scholarship&q=ssc
router.get('/forms', async (req, res) => {
  try {
    const count = await FormListing.countDocuments();
    if (count === 0) {
      await FormListing.insertMany(STARTER_FORMS);
    }

    const { category, q } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (q && q.trim()) {
      filter.$or = [
        { title: { $regex: q.trim(), $options: 'i' } },
        { department: { $regex: q.trim(), $options: 'i' } },
      ];
    }

    const forms = await FormListing.find(filter).sort({ isNew: -1, createdAt: -1 });
    res.json(forms);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load form listings' });
  }
});

// POST /api/forms (Protected: add a new form listing)
router.post('/forms', auth, async (req, res) => {
  try {
    const { title, category, department, eligibility, lastDate, officialUrl } = req.body;
    if (!title || !category || !department || !officialUrl) {
      return res.status(400).json({ message: 'Title, category, department, and officialUrl are required' });
    }
    const created = await FormListing.create({
      title,
      category,
      department,
      eligibility,
      lastDate,
      officialUrl,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create form listing' });
  }
});

module.exports = router;