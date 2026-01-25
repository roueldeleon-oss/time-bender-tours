import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Share2, Instagram, Twitter, Facebook, Copy, Check, Sparkles } from 'lucide-react';

export default function AISocialPostGenerator({ tourData, photoUrl, userExperience }) {
  const [generatedPosts, setGeneratedPosts] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState('instagram');

  const platforms = {
    instagram: { icon: Instagram, label: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
    twitter: { icon: Twitter, label: 'Twitter/X', color: 'bg-blue-500' },
    facebook: { icon: Facebook, label: 'Facebook', color: 'bg-blue-600' }
  };

  const generatePosts = useMutation({
    mutationFn: async () => {
      const prompt = `You are a social media expert. Create engaging posts for sharing a tour experience:

**Tour:** ${tourData.title}
**Description:** ${tourData.description}
${tourData.location ? `**Location:** ${tourData.location}` : ''}
${userExperience ? `**User Experience:** ${userExperience}` : ''}

Create 3 different post variations for ${selectedPlatform}:
1. Enthusiastic and inspiring
2. Informative with key highlights
3. Story-driven and personal

For each post:
- Match the tone and style of ${selectedPlatform}
- Include relevant emojis (but not too many)
- Add 5-8 relevant hashtags
- Keep it authentic and engaging
- Highlight unique aspects of the experience
${selectedPlatform === 'twitter' ? '- Stay under 280 characters' : ''}
${selectedPlatform === 'instagram' ? '- First line should be a hook' : ''}

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            posts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  style: { type: 'string' },
                  caption: { type: 'string' },
                  hashtags: { type: 'array', items: { type: 'string' } },
                  call_to_action: { type: 'string' }
                }
              }
            },
            best_time_to_post: { type: 'string' },
            engagement_tips: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setGeneratedPosts(data);
    }
  });

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-indigo-500" />
          AI Social Post Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!generatedPosts ? (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Generate engaging social media posts for your tour experience
            </p>

            {/* Platform Selection */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Select Platform</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(platforms).map(([key, platform]) => {
                  const Icon = platform.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedPlatform(key)}
                      className={`${selectedPlatform === key ? platform.color + ' text-white' : 'bg-gray-100 text-gray-700'} p-3 rounded-lg flex flex-col items-center gap-2 transition-all hover:shadow-md`}
                    >
                      <Icon className="w-6 h-6" />
                      <span className="text-xs font-semibold">{platform.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              onClick={() => generatePosts.mutate()}
              disabled={generatePosts.isPending}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
            >
              {generatePosts.isPending ? 'Generating Posts...' : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Posts
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Best Time to Post */}
            {generatedPosts.best_time_to_post && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700">⏰ Best Time to Post</p>
                <p className="text-sm text-gray-600">{generatedPosts.best_time_to_post}</p>
              </div>
            )}

            {/* Generated Posts */}
            <div className="space-y-3">
              {generatedPosts.posts.map((post, idx) => (
                <div key={idx} className="bg-white border-2 border-purple-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className="bg-purple-500">{post.style}</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(`${post.caption}\n\n${post.hashtags.join(' ')}`, idx)}
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-1" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-sm text-gray-800 mb-3 whitespace-pre-wrap">{post.caption}</p>

                  <div className="flex flex-wrap gap-1 mb-2">
                    {post.hashtags.map((tag, i) => (
                      <span key={i} className="text-xs text-blue-600 font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {post.call_to_action && (
                    <p className="text-xs text-gray-600 italic mt-2">
                      CTA: {post.call_to_action}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Engagement Tips */}
            {generatedPosts.engagement_tips && generatedPosts.engagement_tips.length > 0 && (
              <div className="bg-amber-50 p-3 rounded-lg">
                <p className="text-xs font-semibold text-gray-700 mb-2">💡 Engagement Tips</p>
                <ul className="space-y-1">
                  {generatedPosts.engagement_tips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-gray-600">• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setGeneratedPosts(null)}
                className="flex-1"
              >
                Generate New Posts
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedPlatform(selectedPlatform === 'instagram' ? 'twitter' : selectedPlatform === 'twitter' ? 'facebook' : 'instagram');
                  setGeneratedPosts(null);
                }}
                className="flex-1"
              >
                Try Different Platform
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}