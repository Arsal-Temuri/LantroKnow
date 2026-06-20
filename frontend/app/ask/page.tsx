'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/Button';
import { Input, TextArea } from '@/components/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Card';

export default function AskQuestionPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t);

    setIsSubmitting(true);

    try {
      const res = await apiClient.createQuestion(title, description, tags);
      if (res.success && res.data) {
        router.push(`/questions/${res.data._id}`);
      } else {
        setError(res.error || 'Failed to create question');
      }
    } catch (err) {
      setError('Failed to create question. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Ask a Question</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="text-red-500 text-sm bg-red-50 p-3 rounded">{error}</div>}

            <Input
              label="Title"
              placeholder="What's your question?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              helpText="Be specific and phrase it as a question"
              required
            />

            <TextArea
              label="Description"
              placeholder="Provide more details about your question..."
              rows={8}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              helpText="Include context, what you've tried, and any error messages"
              required
            />

            <Input
              label="Tags"
              placeholder="e.g., mongodb, typescript, performance"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              helpText="Separate tags with commas. Tags help others find your question."
            />

            <div className="flex gap-3">
              <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
                Post Question
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
