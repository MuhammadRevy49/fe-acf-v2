import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

interface District {
  id: number;
  name: string;
  city_id: number;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const cityId = searchParams.get('city_id');

  // Static data berdasarkan city_id
  const districtsData: { [key: string]: District[] } = {
    '1': [ // Bandung
      { id: 1, name: 'Padalarang', city_id: 1 },
      { id: 2, name: 'Ngamprah', city_id: 1 },
      { id: 3, name: 'Cicalengka', city_id: 1 },
      { id: 4, name: 'Lembang', city_id: 1 },
    ],
    '2': [ // Cimahi
      { id: 5, name: 'Cimahi Selatan', city_id: 2 },
      { id: 6, name: 'Cimahi Tengah', city_id: 2 },
      { id: 7, name: 'Cimahi Utara', city_id: 2 },
    ],
    '9': [ // Jakarta Pusat
      { id: 8, name: 'Menteng', city_id: 9 },
      { id: 9, name: 'Gambir', city_id: 9 },
      { id: 10, name: 'Tanah Abang', city_id: 9 },
    ]
  };

  const districts: District[] = cityId ? districtsData[cityId] || [] : [];

  return NextResponse.json({
    success: true,
    data: districts
  });
}