import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { dream } = await req.json();

    if (!dream || typeof dream !== 'string' || dream.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Dream sequence required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('ONSPACE_AI_API_KEY');
    const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL');

    if (!apiKey || !baseUrl) {
      console.error('Missing OnSpace AI credentials');
      return new Response(
        JSON.stringify({ error: 'AI service configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate interpretation text
    console.log('Generating dream interpretation...');
    const textResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{
          role: 'user',
          content: `You are a cryptic Digital Oracle in a cyberpunk world. Analyze this dream and provide a short, philosophical, mysterious interpretation (2-3 sentences max). Be poetic and enigmatic:\n\n${dream}`
        }],
      }),
    });

    if (!textResponse.ok) {
      const errorText = await textResponse.text();
      console.error('Text generation failed:', errorText);
      return new Response(
        JSON.stringify({ error: `AI text generation failed: ${errorText}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const textData = await textResponse.json();
    const interpretation = textData.choices?.[0]?.message?.content;

    if (!interpretation) {
      console.error('No interpretation in response');
      return new Response(
        JSON.stringify({ error: 'Failed to generate interpretation' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate dream visualization
    console.log('Generating dream visualization...');
    const imagePrompt = `${dream}. Cyberpunk style, neon lights, surrealism, abstract, 8k resolution, dark atmosphere, futuristic, dreamlike, mysterious`;

    const imageResponse = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-pro-image-preview',
        messages: [{
          role: 'user',
          content: imagePrompt
        }],
        modalities: ['image', 'text'],
        image_config: {
          aspect_ratio: '16:9'
        }
      }),
    });

    if (!imageResponse.ok) {
      const errorText = await imageResponse.text();
      console.error('Image generation failed:', errorText);
      return new Response(
        JSON.stringify({ error: `AI image generation failed: ${errorText}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const imageData = await imageResponse.json();
    const imageUrl = imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!imageUrl) {
      console.error('No image in response');
      return new Response(
        JSON.stringify({ error: 'Failed to generate visualization' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Dream decoded successfully');
    return new Response(
      JSON.stringify({
        interpretation,
        imageUrl
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Decode dream error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
