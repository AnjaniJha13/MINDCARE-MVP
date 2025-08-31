// setup.js - Initial Setup Script
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('./config/database');
const Counselor = require('./models/Counselor');

const setupDatabase = async () => {
  try {
    // Connect to the database
    await connectDB();
    
    // Create default counselors
    const defaultCounselors = [
      {
        counselorId: 'dr-sharma',
        name: 'Dr. Priya Sharma',
        title: 'Clinical Psychologist',
        qualifications: ['PhD in Clinical Psychology', 'Licensed Clinical Psychologist'],
        specialization: ['Anxiety Disorders', 'Depression', 'Stress Management'],
        experience: 8,
        languages: ['English', 'Hindi', 'Urdu'],
        availability: {
          days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          timeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
          maxAppointmentsPerDay: 6
        },
        contactInfo: {
          email: 'priya.sharma@college.edu',
          office: 'Student Counseling Center, Room 201'
        }
      },
      {
        counselorId: 'dr-kumar',
        name: 'Dr. Raj Kumar',
        title: 'Student Counselor',
        qualifications: ['MA in Counseling Psychology', 'Certified Student Affairs Professional'],
        specialization: ['Academic Stress', 'Career Counseling', 'Adjustment Issues'],
        experience: 5,
        languages: ['English', 'Hindi', 'Kashmiri'],
        availability: {
          days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          timeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
          maxAppointmentsPerDay: 8
        },
        contactInfo: {
          email: 'raj.kumar@college.edu',
          office: 'Student Counseling Center, Room 203'
        }
      }
    ];
    
    // Insert counselors if they don't already exist
    for (const counselorData of defaultCounselors) {
      const existing = await Counselor.findOne({ counselorId: counselorData.counselorId });
      if (!existing) {
        await Counselor.create(counselorData);
        console.log(`✅ Created counselor: ${counselorData.name}`);
      }
    }
    
    console.log('🎉 Database setup completed successfully');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Setup error:', error);
    process.exit(1);
  }
};

setupDatabase();
