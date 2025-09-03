import { NextResponse } from 'next/server';

interface AcademicYear {
  id: number;
  year: string;
  status: 'active' | 'upcoming' | 'past';
  startDate: string;
  endDate: string;
}

export async function GET() {
  const academicYears: AcademicYear[] = [
    { 
      id: 1, 
      year: '2023/2024', 
      status: 'past',
      startDate: '2023-07-01',
      endDate: '2024-06-30'
    },
    { 
      id: 2, 
      year: '2024/2025', 
      status: 'active',
      startDate: '2024-07-01',
      endDate: '2025-06-30'
    },
    { 
      id: 3, 
      year: '2025/2026', 
      status: 'upcoming',
      startDate: '2025-07-01',
      endDate: '2026-06-30'
    },
    { 
      id: 4, 
      year: '2026/2027', 
      status: 'upcoming',
      startDate: '2026-07-01',
      endDate: '2027-06-30'
    },
  ];

  return NextResponse.json({
    success: true,
    data: academicYears
  });
}
