const mongoose = require('mongoose');
const User = require('./src/models/User');
const Project = require('./src/models/Project');
const Task = require('./src/models/Task');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany();
        await Project.deleteMany();
        await Task.deleteMany();

        // Create Users
        const adminPassword = await bcrypt.hash('admin123', 10);
        const memberPassword = await bcrypt.hash('member123', 10);

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'admin123', // Model will hash it
            role: 'Admin'
        });

        const member1 = await User.create({
            name: 'John Doe',
            email: 'john@example.com',
            password: 'member123',
            role: 'Member'
        });

        const member2 = await User.create({
            name: 'Jane Smith',
            email: 'jane@example.com',
            password: 'member123',
            role: 'Member'
        });

        // Create Projects
        const project1 = await Project.create({
            name: 'Website Redesign',
            description: 'Redesign the corporate website with a modern dark theme and glassmorphism.',
            owner: admin._id,
            members: [member1._id, member2._id]
        });

        const project2 = await Project.create({
            name: 'Mobile App Development',
            description: 'Build a task management mobile app using React Native.',
            owner: admin._id,
            members: [member1._id]
        });

        // Create Tasks
        await Task.create([
            {
                title: 'Design Hero Section',
                description: 'Create a stunning hero section with glass effects.',
                project: project1._id,
                assignedTo: member1._id,
                status: 'Todo',
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                priority: 'High'
            },
            {
                title: 'Implement Auth API',
                description: 'Setup JWT authentication and user registration.',
                project: project1._id,
                assignedTo: member2._id,
                status: 'In Progress',
                dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                priority: 'Medium'
            },
            {
                title: 'Setup Database Schema',
                description: 'Define Mongoose models for projects and tasks.',
                project: project1._id,
                assignedTo: admin._id,
                status: 'Completed',
                dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
                priority: 'Low'
            },
            {
                title: 'Market Research',
                description: 'Analyze competitors in the task management space.',
                project: project2._id,
                assignedTo: member1._id,
                status: 'Todo',
                dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
                priority: 'Medium'
            }
        ]);

        console.log('Database seeded successfully!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();
