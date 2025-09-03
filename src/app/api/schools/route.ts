import { NextResponse } from 'next/server';

interface School {
  id: number;
  name: string;
  location: string;
  level: string;
}

export async function GET() {
  const schools: School[] = [
    { id: 1, name: 'SD Juara Bandung', location: 'Bandung', level: 'SD' },
    { id: 2, name: 'SD Juara Jakarta', location: 'Jakarta', level: 'SD' },
    { id: 3, name: 'SD Juara Surabaya', location: 'Surabaya', level: 'SD' },
    { id: 4, name: 'SMP Juara Bandung', location: 'Bandung', level: 'SMP' },
    { id: 5, name: 'SMP Juara Jakarta', location: 'Jakarta', level: 'SMP' },
    { id: 6, name: 'SMA Juara Bandung', location: 'Bandung', level: 'SMA' },
    { id: 7, name: 'SMA Juara Jakarta', location: 'Jakarta', level: 'SMA' },
    { id: 8, name: 'SD Juara Yogyakarta', location: 'Yogyakarta', level: 'SD' },
    { id: 9, name: 'SMP Juara Yogyakarta', location: 'Yogyakarta', level: 'SMP' },
    { id: 10, name: 'SD Juara Semarang', location: 'Semarang', level: 'SD' },
  ];

  return NextResponse.json({
    success: true,
    data: schools
  });
}