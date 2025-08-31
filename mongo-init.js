db = db.getSiblingDB('mindcare');

// Create collections
db.createCollection('users');
db.createCollection('assessments');
db.createCollection('chatsessions');
db.createCollection('appointments');
db.createCollection('forumposts');
db.createCollection('counselors');

// Create indexes for performance
db.users.createIndex({ "anonymousId": 1 }, { unique: true });
db.users.createIndex({ "lastActive": 1 });

db.assessments.createIndex({ "anonymousId": 1 });
db.assessments.createIndex({ "riskLevel": 1 });
db.assessments.createIndex({ "createdAt": -1 });

db.chatsessions.createIndex({ "sessionId": 1 }, { unique: true });
db.chatsessions.createIndex({ "anonymousId": 1 });
db.chatsessions.createIndex({ "flaggedForReview": 1 });

db.appointments.createIndex({ "counselorId": 1, "date": 1, "time": 1 });
db.appointments.createIndex({ "anonymousId": 1 });
db.appointments.createIndex({ "status": 1 });

db.forumposts.createIndex({ "createdAt": -1 });
db.forumposts.createIndex({ "category": 1 });

db.counselors.createIndex({ "counselorId": 1 }, { unique: true });
db.counselors.createIndex({ "isActive": 1 });

// Insert sample data
db.counselors.insertMany([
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
            office: 'Student Counseling Center, Room 201'
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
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
            office: 'Student Counseling Center, Room 203'
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
    }
]);

print('✅ MongoDB initialized with sample data');