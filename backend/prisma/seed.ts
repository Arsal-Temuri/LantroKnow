import 'dotenv/config';
import { connectDB } from '../src/lib/db';
import { User } from '../src/models/User';
import { Question } from '../src/models/Question';
import { Answer } from '../src/models/Answer';

async function main() {
  console.log('🌱 Seeding MongoDB...');

  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Question.deleteMany({});
  await Answer.deleteMany({});

  // Create 2 demo users
  const user1 = await User.create({
    name: 'Sarah Chen',
    email: 'sarah.chen@lantro.local',
    passwordHash: 'hashed_password_1', // Will be replaced with bcrypt in Phase 5
    role: 'EMPLOYEE',
    department: 'Engineering',
    reputation: 150,
  });

  const user2 = await User.create({
    name: 'Marcus Johnson',
    email: 'marcus.johnson@lantro.local',
    passwordHash: 'hashed_password_2', // Will be replaced with bcrypt in Phase 5
    role: 'EMPLOYEE',
    department: 'Product',
    reputation: 85,
  });

  console.log(`✓ Created users: ${user1.name}, ${user2.name}`);

  // Create 5 questions
  const q1 = await Question.create({
    title: 'How do I optimize database queries in MongoDB?',
    description:
      'I have a complex aggregation pipeline that involves multiple stages and it seems slow. What are the best practices for query optimization with MongoDB?',
    tags: ['mongodb', 'database', 'performance'],
    authorId: user1._id,
  });

  const q2 = await Question.create({
    title: 'Best practices for error handling in Express.js',
    description:
      'Should I use try-catch blocks or middleware for error handling? What is the recommended approach for a production API?',
    tags: ['express', 'nodejs', 'error-handling'],
    authorId: user2._id,
  });

  const q3 = await Question.create({
    title: 'How to implement real-time notifications with WebSockets?',
    description:
      'We need to push notifications to users in real-time. Should we use Socket.io, native WebSockets, or something else?',
    tags: ['websockets', 'realtime', 'nodejs'],
    authorId: user1._id,
  });

  const q4 = await Question.create({
    title: 'Tailwind CSS vs traditional CSS-in-JS libraries',
    description:
      'We are deciding on a styling approach for our new React project. What are the pros and cons of Tailwind vs styled-components or Emotion?',
    tags: ['css', 'frontend', 'react'],
    authorId: user2._id,
  });

  const q5 = await Question.create({
    title: 'How to structure a large TypeScript codebase?',
    description:
      'Our project is growing and we want to maintain clean code organization. Any recommendations on folder structure and module organization?',
    tags: ['typescript', 'architecture', 'best-practices'],
    authorId: user1._id,
  });

  console.log(`✓ Created 5 questions`);

  // Create answers for the questions
  const a1 = await Answer.create({
    content:
      'Use projection to only fetch the fields you need, avoid N+1 queries by using `$lookup` strategically, and leverage database indexes on frequently queried fields.',
    questionId: q1._id,
    authorId: user2._id,
  });

  const a2 = await Answer.create({
    content:
      'For better performance, consider using `$project` in aggregation pipelines instead of fetching unnecessary fields. Also, batch queries together and use connection pooling.',
    questionId: q1._id,
    authorId: user1._id,
  });

  const a3 = await Answer.create({
    content:
      'Use centralized error handling middleware in Express. Define custom error classes and catch errors in your route handlers, then pass them to middleware for consistent responses.',
    questionId: q2._id,
    authorId: user2._id,
  });

  const a4 = await Answer.create({
    content:
      'Socket.io is great for most use cases because it provides fallbacks if WebSockets are not available. Native WebSockets are lighter but require more setup.',
    questionId: q3._id,
    authorId: user1._id,
  });

  const a5 = await Answer.create({
    content:
      'Tailwind is excellent for rapid prototyping and consistent design systems. CSS-in-JS libraries give you more dynamic styling but add runtime overhead.',
    questionId: q4._id,
    authorId: user2._id,
  });

  console.log(`✓ Created 5 answers`);

  // Add some votes to questions and answers
  await Question.updateOne(
    { _id: q1._id },
    {
      upvoterIds: [user2._id],
      votes: 1,
      views: 42,
    }
  );

  await Question.updateOne(
    { _id: q2._id },
    {
      upvoterIds: [user1._id],
      downvoterIds: [],
      votes: 1,
      views: 18,
    }
  );

  await Question.updateOne(
    { _id: q3._id },
    {
      upvoterIds: [user2._id, user1._id],
      downvoterIds: [],
      votes: 2,
      views: 67,
    }
  );

  await Answer.updateOne(
    { _id: a1._id },
    {
      upvoterIds: [user1._id],
      votes: 1,
    }
  );

  await Answer.updateOne(
    { _id: a3._id },
    {
      upvoterIds: [user1._id, user2._id],
      votes: 2,
    }
  );

  console.log(`✓ Added votes to questions and answers`);

  // Update question answer counts
  await Question.updateOne({ _id: q1._id }, { answerCount: 2 });
  await Question.updateOne({ _id: q2._id }, { answerCount: 1 });
  await Question.updateOne({ _id: q3._id }, { answerCount: 1 });
  await Question.updateOne({ _id: q4._id }, { answerCount: 1 });

  console.log(`✓ Updated question answer counts`);

  console.log('✅ Database seeding completed successfully!');
  process.exit(0);
}

main().catch((e) => {
  console.error('❌ Seeding failed:', e);
  process.exit(1);
});
