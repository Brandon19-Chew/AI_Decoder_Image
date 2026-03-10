import { createClient } from '@supabase/supabase-js';
import { FunctionsHttpError } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface DecodeDreamResponse {
  interpretation: string;
  imageUrl: string;
}

export async function decodeDream(dream: string): Promise<DecodeDreamResponse> {
  const { data, error } = await supabase.functions.invoke('decode-dream', {
    body: { dream },
  });

  if (error) {
    let errorMessage = error.message;
    if (error instanceof FunctionsHttpError) {
      try {
        const statusCode = error.context?.status ?? 500;
        const textContent = await error.context?.text();
        errorMessage = `[Code: ${statusCode}] ${textContent || error.message || 'Unknown error'}`;
      } catch {
        errorMessage = `${error.message || 'Failed to decode dream'}`;
      }
    }
    throw new Error(errorMessage);
  }

  return data;
}
