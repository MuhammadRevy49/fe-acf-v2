import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

interface City {
  id: number;
  name: string;
  province_id: number;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const provinceId = searchParams.get('province_id');

  // Static data berdasarkan province_id
  const citiesData: { [key: string]: City[] } = {
    '1': [ // Jawa Barat
      { id: 1, name: 'Bandung', province_id: 1 },
      { id: 2, name: 'Cimahi', province_id: 1 },
      { id: 3, name: 'Bekasi', province_id: 1 },
      { id: 4, name: 'Depok', province_id: 1 },
      { id: 5, name: 'Bogor', province_id: 1 },
    ],
    '2': [ // Jawa Tengah
      { id: 6, name: 'Semarang', province_id: 2 },
      { id: 7, name: 'Surakarta', province_id: 2 },
      { id: 8, name: 'Yogyakarta', province_id: 2 },
    ],
    '4': [ // DKI Jakarta
      { id: 9, name: 'Jakarta Pusat', province_id: 4 },
      { id: 10, name: 'Jakarta Barat', province_id: 4 },
      { id: 11, name: 'Jakarta Timur', province_id: 4 },
      { id: 12, name: 'Jakarta Selatan', province_id: 4 },
      { id: 13, name: 'Jakarta Utara', province_id: 4 },
    ]
  };

  const cities: City[] = provinceId ? citiesData[provinceId] || [] : [];

  return NextResponse.json({
    success: true,
    data: cities
  });
}