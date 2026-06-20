'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from './Button';

interface VoteButtonsProps {
  votes: number;
  upvoterIds: string[];
  downvoterIds: string[];
  onVote: (voteType: 'up' | 'down') => Promise<void>;
}

export function VoteButtons({ votes, upvoterIds, downvoterIds, onVote }: VoteButtonsProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [optimisticVotes, setOptimisticVotes] = useState(votes);
  const [optimisticUp, setOptimisticUp] = useState(upvoterIds);
  const [optimisticDown, setOptimisticDown] = useState(downvoterIds);

  if (!user) return null;

  const hasUpvoted = optimisticUp.includes(user.id);
  const hasDownvoted = optimisticDown.includes(user.id);

  const handleVote = async (voteType: 'up' | 'down') => {
    setIsLoading(true);

    let newUp = [...optimisticUp];
    let newDown = [...optimisticDown];

    // Remove from both
    newUp = newUp.filter((id) => id !== user.id);
    newDown = newDown.filter((id) => id !== user.id);

    // Add to appropriate array if not already voted that way
    if (voteType === 'up' && !hasUpvoted) newUp.push(user.id);
    if (voteType === 'down' && !hasDownvoted) newDown.push(user.id);

    // Optimistic update
    setOptimisticUp(newUp);
    setOptimisticDown(newDown);
    setOptimisticVotes(newUp.length - newDown.length);

    try {
      await onVote(voteType);
    } catch {
      // Revert on error
      setOptimisticUp(upvoterIds);
      setOptimisticDown(downvoterIds);
      setOptimisticVotes(votes);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={hasUpvoted ? 'primary' : 'outline'}
        size="sm"
        onClick={() => handleVote('up')}
        disabled={isLoading}
        isLoading={isLoading}
      >
        ▲
      </Button>
      <span className="text-lg font-bold text-gray-900 w-12 text-center">{optimisticVotes}</span>
      <Button
        variant={hasDownvoted ? 'danger' : 'outline'}
        size="sm"
        onClick={() => handleVote('down')}
        disabled={isLoading}
        isLoading={isLoading}
      >
        ▼
      </Button>
    </div>
  );
}
