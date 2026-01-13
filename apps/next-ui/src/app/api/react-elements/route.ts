import { NextResponse } from 'next/server';

/**
 * API endpoint to expose React web components registration
 * Angular can call this to get the registration function
 */
export async function GET() {
  return NextResponse.json({
    message: 'React elements module is available',
    available: true,
  });
}

