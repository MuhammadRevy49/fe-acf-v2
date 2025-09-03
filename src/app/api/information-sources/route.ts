import { NextResponse } from 'next/server';

interface InformationSource {
  id: number;
  name: string;
  category: 'digital' | 'social' | 'referral' | 'traditional' | 'other';
  description?: string;
}

export async function GET() {
  const informationSources: InformationSource[] = [
    { 
      id: 1, 
      name: 'Website', 
      category: 'digital',
      description: 'Official school website'
    },
    { 
      id: 2, 
      name: 'Instagram', 
      category: 'social',
      description: 'Social media platform'
    },
    { 
      id: 3, 
      name: 'Facebook', 
      category: 'social',
      description: 'Social media platform'
    },
    { 
      id: 4, 
      name: 'WhatsApp', 
      category: 'social',
      description: 'Messaging platform'
    },
    { 
      id: 5, 
      name: 'Friend/Family', 
      category: 'referral',
      description: 'Word of mouth recommendation'
    },
    { 
      id: 6, 
      name: 'Google Search', 
      category: 'digital',
      description: 'Search engine results'
    },
    { 
      id: 7, 
      name: 'YouTube', 
      category: 'social',
      description: 'Video platform'
    },
    { 
      id: 8, 
      name: 'Newspaper', 
      category: 'traditional',
      description: 'Print media advertisement'
    },
    { 
      id: 9, 
      name: 'Radio', 
      category: 'traditional',
      description: 'Radio advertisement'
    },
    { 
      id: 10, 
      name: 'School Event/Exhibition', 
      category: 'other',
      description: 'Educational fair or school event'
    },
    { 
      id: 11, 
      name: 'Teacher Recommendation', 
      category: 'referral',
      description: 'Recommended by current/former teacher'
    },
    { 
      id: 12, 
      name: 'Other', 
      category: 'other',
      description: 'Other sources not listed'
    },
  ];

  return NextResponse.json({
    success: true,
    data: informationSources
  });
}