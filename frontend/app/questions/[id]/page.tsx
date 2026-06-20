'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiClient, Question, Answer } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/Button';
import { TextArea } from '@/components/Input';
import { Card, CardContent, CardFooter } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { VoteButtons } from '@/components/VoteButtons';
import { AnswerCard } from '@/components/AnswerCard';
import { SkeletonList } from '@/components/LoadingSkeleton';
import { formatDistanceToNow } from 'date-fns';

export default function QuestionDetailPage() {
  const { user } = useAuth();
  const { id } = useParams() as { id: string };
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState('');
  const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const qRes = await apiClient.getQuestionById(id);
        if (qRes.success && qRes.data) {
          setQuestion(qRes.data);
        }

        const aRes = await apiClient.getAnswersByQuestion(id);
        if (aRes.success && aRes.data) {
          setAnswers(aRes.data);
        }
      } catch (err) {
        setError('Failed to load question');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleVoteQuestion = async (voteType: 'up' | 'down') => {
    try {
      const res = await apiClient.voteQuestion(id, voteType);
      if (res.success && res.data) {
        setQuestion(res.data);
      }
    } catch (err) {
      console.error('Failed to vote:', err);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerContent.trim()) return;

    setIsSubmittingAnswer(true);
    try {
      const res = await apiClient.createAnswer(id, answerContent);
      if (res.success && res.data) {
        setAnswers([...answers, res.data]);
        setAnswerContent('');
        if (question) {
          setQuestion({ ...question, answerCount: question.answerCount + 1 });
        }
      }
    } catch (err) {
      setError('Failed to submit answer');
      console.error(err);
    } finally {
      setIsSubmittingAnswer(false);
    }
  };

  const handleVoteAnswer = async (answerId: string, voteType: 'up' | 'down') => {
    try {
      const res = await apiClient.voteAnswer(answerId, voteType);
      if (res.success && res.data) {
        setAnswers(answers.map((a) => (a._id === answerId ? res.data : a)));
      }
    } catch (err) {
      console.error('Failed to vote:', err);
    }
  };

  const handleAcceptAnswer = async (answerId: string) => {
    try {
      const res = await apiClient.acceptAnswer(answerId);
      if (res.success && res.data) {
        setAnswers(answers.map((a) => (a._id === answerId ? res.data : { ...a, isAccepted: false })));
      }
    } catch (err) {
      console.error('Failed to accept answer:', err);
    }
  };

  if (isLoading) return <SkeletonList count={3} />;
  if (!question) return <div className="text-center text-red-500">Question not found</div>;

  const isQuestionAuthor = user?.id === question.authorId;

  return (
    <div className="space-y-6">
      {/* Question */}
      <Card>
        <CardContent className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">{question.title}</h1>

          <p className="text-gray-700 whitespace-pre-wrap">{question.description}</p>

          <div className="flex flex-wrap gap-2">
            {question.tags.map((tag) => (
              <Badge key={tag} variant="primary">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>

        <CardFooter className="justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#39B1D1] to-blue-600 flex items-center justify-center text-white font-bold">
              {question.author?.name.charAt(0)}
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-900">{question.author?.name}</p>
              <p className="text-gray-500">{formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}</p>
            </div>
          </div>

          <div className="flex gap-4 text-sm text-gray-500">
            <span>👁 {question.views} views</span>
            <span>💬 {question.answerCount} answers</span>
          </div>

          <VoteButtons
            votes={question.votes}
            upvoterIds={question.upvoterIds}
            downvoterIds={question.downvoterIds}
            onVote={handleVoteQuestion}
          />
        </CardFooter>
      </Card>

      {/* Answers Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{question.answerCount} Answers</h2>
        <div className="space-y-4">
          {answers.map((answer) => (
            <AnswerCard
              key={answer._id}
              answer={answer}
              isQuestionAuthor={isQuestionAuthor}
              onVote={() => handleVoteAnswer(answer._id, answer.upvoterIds.includes(user?.id || '') ? 'down' : 'up')}
              onAccept={() => handleAcceptAnswer(answer._id)}
            />
          ))}
        </div>
      </div>

      {/* Submit Answer Form */}
      {error && <div className="text-red-500 text-sm">{error}</div>}

      <Card>
        <CardContent>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Your Answer</h3>
          <form onSubmit={handleSubmitAnswer} className="space-y-4">
            <TextArea
              label="Answer"
              placeholder="Write your answer here..."
              rows={6}
              value={answerContent}
              onChange={(e) => setAnswerContent(e.target.value)}
              required
            />
            <Button type="submit" isLoading={isSubmittingAnswer} disabled={isSubmittingAnswer}>
              Submit Answer
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
