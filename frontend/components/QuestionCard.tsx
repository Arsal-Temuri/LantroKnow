'use client';

import Link from 'next/link';
import { Question } from '@/lib/api';
import { Card, CardContent, CardFooter } from './Card';
import { Badge } from './Badge';
import { formatDistanceToNow } from 'date-fns';

interface QuestionCardProps {
  question: Question;
}

export function QuestionCard({ question }: QuestionCardProps) {
  return (
    <Link href={`/questions/${question._id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="space-y-3">
          <h3 className="text-lg font-bold text-[#39B1D1] hover:underline">{question.title}</h3>

          <p className="text-gray-600 text-sm line-clamp-2">{question.description}</p>

          <div className="flex flex-wrap gap-2">
            {question.tags.map((tag) => (
              <Badge key={tag} variant="primary">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex gap-4">
              <span>👁 {question.views} views</span>
              <span>⬆ {question.votes} votes</span>
              <span>💬 {question.answerCount} answers</span>
            </div>
            {question.acceptedAnswerId && <Badge variant="success">✓ Answered</Badge>}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#39B1D1] to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                {question.author?.name.charAt(0)}
              </div>
              <div className="text-xs">
                <p className="font-medium text-gray-900">{question.author?.name}</p>
                <p className="text-gray-500">{formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
