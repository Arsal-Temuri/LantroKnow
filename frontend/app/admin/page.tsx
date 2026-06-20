'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiClient, Question } from '@/lib/api';
import { Card, CardContent } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { SkeletonList } from '@/components/LoadingSkeleton';
import { QuestionCard } from '@/components/QuestionCard';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalQuestions: 0,
    totalAnswers: 0,
    avgReputation: 0,
  });

  // Check if user is admin
  if (user?.role !== 'ADMIN') {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 text-lg">You do not have permission to access this page.</p>
      </div>
    );
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await apiClient.getQuestions(1, 100);
        if (res.success && res.data) {
          setQuestions(res.data);

          // Calculate stats
          const totalAnswers = res.data.reduce((sum, q) => sum + q.answerCount, 0);
          setStats({
            totalQuestions: res.data.length,
            totalAnswers,
            avgReputation: 42, // Placeholder
          });
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Community statistics and management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-[#39B1D1]">{stats.totalQuestions}</div>
            <div className="text-gray-600 mt-2">Total Questions</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-[#39B1D1]">{stats.totalAnswers}</div>
            <div className="text-gray-600 mt-2">Total Answers</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-[#39B1D1]">{stats.avgReputation}</div>
            <div className="text-gray-600 mt-2">Avg Reputation</div>
          </CardContent>
        </Card>
      </div>

      {/* Tag Analytics */}
      <Card>
        <CardContent className="py-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Popular Tags</h2>
          <div className="flex flex-wrap gap-2">
            {Array.from(
              new Set(
                questions
                  .flatMap((q) => q.tags)
                  .sort((a, b) => {
                    const aCount = questions.filter((q) => q.tags.includes(a)).length;
                    const bCount = questions.filter((q) => q.tags.includes(b)).length;
                    return bCount - aCount;
                  })
              )
            )
              .slice(0, 20)
              .map((tag) => {
                const count = questions.filter((q) => q.tags.includes(tag)).length;
                return (
                  <Badge key={tag} variant="primary">
                    {tag} ({count})
                  </Badge>
                );
              })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Questions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Questions</h2>
        {isLoading ? (
          <SkeletonList count={5} />
        ) : questions.length > 0 ? (
          <div className="space-y-4">
            {questions.slice(0, 10).map((q) => (
              <QuestionCard key={q._id} question={q} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">No questions yet.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
