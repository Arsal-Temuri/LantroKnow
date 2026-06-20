'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiClient, Question } from '@/lib/api';
import { Button } from '@/components/Button';
import { Card, CardContent } from '@/components/Card';
import { QuestionCard } from '@/components/QuestionCard';
import { SkeletonList } from '@/components/LoadingSkeleton';

export default function Home() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await apiClient.getQuestions(1, 5, undefined, undefined, 'recent');
        if (res.success && res.data) {
          setQuestions(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch questions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#39B1D1] to-blue-600 rounded-lg p-12 text-white">
        <h1 className="text-4xl font-bold mb-3">Welcome to LantroKnow 🧠</h1>
        <p className="text-lg mb-6 opacity-90">Your internal Q&A platform with AI-powered insights</p>
        <div className="flex gap-4">
          <Link href="/questions">
            <Button variant="secondary" size="lg">
              Browse Questions
            </Button>
          </Link>
          <Link href="/ask">
            <Button variant="secondary" size="lg">
              Ask a Question
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-[#39B1D1]">{questions.length}</div>
            <div className="text-gray-600 mt-2">Total Questions</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-[#39B1D1]">{user?.reputation || 0}</div>
            <div className="text-gray-600 mt-2">Your Reputation</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-[#39B1D1]">100+</div>
            <div className="text-gray-600 mt-2">Community Members</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Questions */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Recent Questions</h2>
          <Link href="/questions">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {isLoading ? (
          <SkeletonList count={3} />
        ) : questions.length > 0 ? (
          <div className="space-y-4">
            {questions.map((q) => (
              <QuestionCard key={q._id} question={q} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No questions yet. Be the first to ask!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
