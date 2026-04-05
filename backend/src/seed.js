import dotenv from 'dotenv';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import Task from './models/Task.js';
import User from './models/User.js';

dotenv.config();

const seed = async () => {
  await connectDatabase();

  await Task.deleteMany({});
  await User.deleteMany({});

  const user = await User.create({
    name: 'Demo Student',
    email: env.demoUserEmail,
    password: env.demoUserPassword,
  });

  const now = new Date();
  const day = 24 * 60 * 60 * 1000;

  await Task.insertMany([
    {
      user: user._id,
      title: 'Finish calculus assignment',
      description: 'Complete the final two problem sets before class.',
      category: 'coursework',
      tags: ['math', 'homework'],
      subtasks: [
        { title: 'Review lecture notes', completed: true },
        { title: 'Complete problem set 9', completed: false },
        { title: 'Upload PDF submission', completed: false },
      ],
      dueDate: new Date(now.getTime() + day),
      priority: 'high',
      status: 'pending',
    },
    {
      user: user._id,
      title: 'Prepare biology lab summary',
      description: 'Review notes and submit the weekly lab reflection.',
      category: 'lab',
      tags: ['biology', 'writing'],
      subtasks: [
        { title: 'Summarize observations', completed: true },
        { title: 'Add hypothesis paragraph', completed: false },
      ],
      dueDate: new Date(now.getTime() + day * 2),
      priority: 'medium',
      status: 'pending',
    },
    {
      user: user._id,
      title: 'Read history chapter 6',
      description: 'Annotate key events for the quiz next week.',
      category: 'study',
      tags: ['history', 'reading'],
      subtasks: [{ title: 'Highlight major events', completed: false }],
      dueDate: new Date(now.getTime() + day * 5),
      priority: 'low',
      status: 'pending',
    },
    {
      user: user._id,
      title: 'Upload internship application draft',
      description: 'Double-check resume formatting and send it.',
      category: 'career',
      tags: ['career', 'resume'],
      subtasks: [
        { title: 'Proofread resume', completed: true },
        { title: 'Attach cover letter', completed: false },
      ],
      dueDate: new Date(now.getTime() - day),
      priority: 'high',
      status: 'pending',
    },
    {
      user: user._id,
      title: 'Submit discussion board reply',
      description: 'Respond to two classmates with citations.',
      category: 'coursework',
      tags: ['discussion', 'writing'],
      subtasks: [
        { title: 'Reply to first classmate', completed: true },
        { title: 'Reply to second classmate', completed: true },
      ],
      dueDate: new Date(now.getTime() - day * 2),
      priority: 'medium',
      status: 'completed',
      completedAt: new Date(now.getTime() - day),
    },
    {
      user: user._id,
      title: 'Plan next week study blocks',
      description: 'Map out focused study sessions before midterms.',
      category: 'planning',
      tags: ['planning', 'weekly'],
      subtasks: [
        { title: 'Check exam dates', completed: false },
        { title: 'Block calendar time', completed: false },
      ],
      dueDate: new Date(now.getTime() + day * 3),
      priority: 'medium',
      status: 'pending',
    },
  ]);

  console.log('Seed data created successfully');
  console.log(`Demo email: ${env.demoUserEmail}`);
  console.log(`Demo password: ${env.demoUserPassword}`);
  process.exit(0);
};

seed().catch((error) => {
  console.error('Seeding failed', error);
  process.exit(1);
});
