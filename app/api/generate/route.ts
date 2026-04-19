import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { code, testFramework, language } = await req.json();
    if (!code?.trim()) {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    const frameworkMap: Record<string, string> = {
      jest: 'Jest (describe, it, expect, beforeEach, jest.fn(), toBe, toEqual, toThrow)',
      vitest: 'Vitest (vi.fn(), vi.spyOn(), describe, it, expect)',
      mocha: 'Mocha + Chai (describe, it, expect/should, before)',
      pytest: 'pytest (def test_*, assert, @pytest.fixture, parametrize)',
      unittest: 'Python unittest (unittest.TestCase, self.assertEqual, setUp)',
      rspec: 'RSpec (describe, it, expect, before, let)',
      testing_library: 'React Testing Library (@testing-library/react, render, fireEvent, screen, waitFor)',
    };
    const guide = frameworkMap[testFramework] || frameworkMap.jest;

    const systemPrompt = `Write comprehensive test cases for ${language || 'the provided'} code using ${guide}. Cover:
1. Happy path (typical input → expected output)
2. Edge cases (empty, null, undefined, boundary values)
3. Error cases (invalid input → throws error)
4. Type/coercion edge cases
Use descriptive test names: "should [expected behavior] when [condition]".`;

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Write test cases for:\n\n${code}` },
        ],
        temperature: 0.5,
        max_tokens: 2048,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: res.status });
    }

    const data = await res.json();
    const output = data.choices?.[0]?.message?.content || 'No output generated.';
    return NextResponse.json({ output });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
