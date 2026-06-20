'use client';

import { Answer } from '@/lib/api';
import { Card, CardContent, CardFooter } from './Card';
import { VoteButtons } from './VoteButtons';
import { Badge } from './Badge';
import { Button } from './Button';
import { formatDistanceToNow } from 'date-fns';

interface AnswerCardProps {
  answer: Answer;
  isQuestionAuthor: boolean;
  onVote: (voteType: 'up' | 'down') => Promise<void>;
  onAccept: () => Promise<void>;
}

export function AnswerCard({ answer, isQuestionAuthor, onVote, onAccept }: AnswerCardProps) {
  return (
    <Card className={isQuestionAuthor && answer.isAccepted ? 'border-green-300 bg-green-50' : ''}>
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-gray-800 whitespace-pre-wrap">{answer.content}</p>
          </div>
          <VoteButtons
            votes={answer.votes}
            upvoterIds={answer.upvoterIds}
            downvoterIds={answer.downvoterIds}
            onVote={onVote}
          />
        </div>

        {answer.isAccepted && <Badge variant="success">✓ Accepted Answer</Badge>}
      </CardContent>

      <CardFooter className="justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#39B1D1] to-blue-600 flex items-center justify-center text-white text-xs font-bold">
            {answer.author?.name.charAt(0)}
          </div>
          <div className="text-xs">
            <p className="font-medium text-gray-900">{answer.author?.name}</p>
            <p className="text-gray-500">{formatDistanceToNow(new Date(answer.createdAt), { addSuffix: true })}</p>
          </div>
        </div>

        {isQuestionAuthor && !answer.isAccepted && (
          <Button variant="success" size="sm" onClick={onAccept}>
            ✓ Accept
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
