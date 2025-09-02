import { NextResponse } from 'next/server';

interface Province {
  id: number;
  name: string;
}

export async function GET() {
  const provinces: Province[] = [
    { id: 1, name: 'Jawa Barat' },
    { id: 2, name: 'Jawa Tengah' },
    { id: 3, name: 'Jawa Timur' },
    { id: 4, name: 'DKI Jakarta' },
    { id: 5, name: 'Banten' },
    { id: 6, name: 'DI Yogyakarta' },
    { id: 7, name: 'Sumatera Utara' },
    { id: 8, name: 'Sumatera Barat' },
    { id: 9, name: 'Sumatera Selatan' },
    { id: 10, name: 'Kalimantan Timur' },
  ];

  return NextResponse.json({
    success: true,
    data: provinces
  });
}