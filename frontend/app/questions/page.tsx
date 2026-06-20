'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient, Question } from '@/lib/api';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card, CardContent } from '@/components/Card';
import { QuestionCard } from '@/components/QuestionCard';
import { SkeletonList } from '@/components/LoadingSkeleton';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [sort, setSort] = useState<'recent' | 'votes' | 'views'>('recent');
  const [showUnresolved, setShowUnresolved] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchQuestions = async () => {
      setIsLoading(true);
      try {
        let res;
        if (showUnresolved) {
          res = await apiClient.getUnresolvedQuestions(page, 10);
        } else {
          res = await apiClient.getQuestions(page, 10, search || undefined, tag || undefined, sort);
        }
        if (res.success && res.data) {
          setQuestions(res.data);
          if (res.pagination) {
            setTotalPages(res.pagination.totalPages);
          }
        }
      } catch (error) {
        console.error('Failed to fetch questions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, [page, search, tag, sort, showUnresolved]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Questions</h1>
        <Link href="/ask">
          <Button>Ask a Question</Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex gap-2 mb-4">
            <Button
              variant={showUnresolved ? 'primary' : 'outline'}
              size="sm"
              onClick={() => {
                setShowUnresolved(!showUnresolved);
                setPage(1);
              }}
            >
              {showUnresolved ? '✓ Unresolved Only' : 'Show All'}
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Search"
              placeholder="Search questions..."
              value={search}
              disabled={showUnresolved}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Input
              label="Tag"
              placeholder="Filter by tag..."
              value={tag}
              disabled={showUnresolved}
              onChange={(e) => {
                setTag(e.target.value);
                setPage(1);
              }}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort</label>
              <select
                value={sort}
                disabled={showUnresolved}
                onChange={(e) => {
                  setSort(e.target.value as 'recent' | 'votes' | 'views');
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#39B1D1] text-gray-900"
              >
                <option value="recent">Most Recent</option>
                <option value="votes">Most Voted</option>
                <option value="views">Most Viewed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      {isLoading ? (
        <SkeletonList count={5} />
      ) : questions.length > 0 ? (
        <div className="space-y-4">
          {questions.map((q) => (
            <QuestionCard key={q._id} question={q} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">No questions found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="px-4 py-2 text-gray-700">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
