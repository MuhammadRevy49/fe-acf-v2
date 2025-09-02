import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

interface Subdistrict {
  id: number;
  name: string;
  district_id: number;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const districtId = searchParams.get('district_id');

  // Static data berdasarkan district_id
  const subdistrictsData: { [key: string]: Subdistrict[] } = {
    '1': [ // Padalarang
      { id: 1, name: 'Kertajaya', district_id: 1 },
      { id: 2, name: 'Padalarang', district_id: 1 },
      { id: 3, name: 'Cipatat', district_id: 1 },
    ],
    '2': [ // Ngamprah
      { id: 4, name: 'Ngamprah', district_id: 2 },
      { id: 5, name: 'Sukatani', district_id: 2 },
      { id: 6, name: 'Tanjungmekar', district_id: 2 },
    ],
    '8': [ // Menteng
      { id: 7, name: 'Menteng', district_id: 8 },
      { id: 8, name: 'Pegangsaan', district_id: 8 },
      { id: 9, name: 'Cikini', district_id: 8 },
    ]
  };

  const subdistricts: Subdistrict[] = districtId ? subdistrictsData[districtId] || [] : [];

  return NextResponse.json({
    success: true,
    data: subdistricts
  });
}