// Comprehensive Nigerian States, FCT and Major Cities
export interface NigerianState {
  name: string;
  capital: string;
  zone: 'North Central' | 'North East' | 'North West' | 'South East' | 'South South' | 'South West';
  majorCities: string[];
}

export const NIGERIAN_STATES_AND_FCT: NigerianState[] = [
  // Federal Capital Territory
  {
    name: 'Federal Capital Territory (FCT)',
    capital: 'Abuja',
    zone: 'North Central',
    majorCities: ['Abuja', 'Gwagwalada', 'Kuje', 'Kwali', 'Abaji', 'Bwari']
  },
  
  // North Central States
  {
    name: 'Benue',
    capital: 'Makurdi',
    zone: 'North Central',
    majorCities: ['Makurdi', 'Gboko', 'Otukpo', 'Katsina-Ala', 'Vandeikya']
  },
  {
    name: 'Kogi',
    capital: 'Lokoja',
    zone: 'North Central',
    majorCities: ['Lokoja', 'Okene', 'Idah', 'Kabba', 'Anyigba', 'Ajaokuta']
  },
  {
    name: 'Kwara',
    capital: 'Ilorin',
    zone: 'North Central',
    majorCities: ['Ilorin', 'Offa', 'Omu-Aran', 'Lafiagi', 'Share', 'Pategi']
  },
  {
    name: 'Nasarawa',
    capital: 'Lafia',
    zone: 'North Central',
    majorCities: ['Lafia', 'Keffi', 'Akwanga', 'Nasarawa', 'Doma']
  },
  {
    name: 'Niger',
    capital: 'Minna',
    zone: 'North Central',
    majorCities: ['Minna', 'Bida', 'Kontagora', 'Suleja', 'New Bussa']
  },
  {
    name: 'Plateau',
    capital: 'Jos',
    zone: 'North Central',
    majorCities: ['Jos', 'Bukuru', 'Shendam', 'Pankshin', 'Vom']
  },

  // North East States
  {
    name: 'Adamawa',
    capital: 'Yola',
    zone: 'North East',
    majorCities: ['Yola', 'Jimeta', 'Mubi', 'Numan', 'Ganye']
  },
  {
    name: 'Bauchi',
    capital: 'Bauchi',
    zone: 'North East',
    majorCities: ['Bauchi', 'Azare', 'Misau', 'Jama\'are', 'Katagum']
  },
  {
    name: 'Borno',
    capital: 'Maiduguri',
    zone: 'North East',
    majorCities: ['Maiduguri', 'Biu', 'Bama', 'Gubio', 'Monguno']
  },
  {
    name: 'Gombe',
    capital: 'Gombe',
    zone: 'North East',
    majorCities: ['Gombe', 'Deba', 'Kaltungo', 'Billiri']
  },
  {
    name: 'Taraba',
    capital: 'Jalingo',
    zone: 'North East',
    majorCities: ['Jalingo', 'Wukari', 'Bali', 'Serti', 'Gembu']
  },
  {
    name: 'Yobe',
    capital: 'Damaturu',
    zone: 'North East',
    majorCities: ['Damaturu', 'Potiskum', 'Gashua', 'Nguru', 'Geidam']
  },

  // North West States
  {
    name: 'Jigawa',
    capital: 'Dutse',
    zone: 'North West',
    majorCities: ['Dutse', 'Hadejia', 'Gumel', 'Kazaure', 'Ringim']
  },
  {
    name: 'Kaduna',
    capital: 'Kaduna',
    zone: 'North West',
    majorCities: ['Kaduna', 'Zaria', 'Kafanchan', 'Kagoro', 'Saminaka']
  },
  {
    name: 'Kano',
    capital: 'Kano',
    zone: 'North West',
    majorCities: ['Kano', 'Wudil', 'Gwarzo', 'Rano', 'Bichi']
  },
  {
    name: 'Katsina',
    capital: 'Katsina',
    zone: 'North West',
    majorCities: ['Katsina', 'Daura', 'Funtua', 'Malumfashi', 'Dutsin-Ma']
  },
  {
    name: 'Kebbi',
    capital: 'Birnin Kebbi',
    zone: 'North West',
    majorCities: ['Birnin Kebbi', 'Argungu', 'Yauri', 'Zuru', 'Bagudo']
  },
  {
    name: 'Sokoto',
    capital: 'Sokoto',
    zone: 'North West',
    majorCities: ['Sokoto', 'Tambuwal', 'Gwadabawa', 'Illela', 'Wamako']
  },
  {
    name: 'Zamfara',
    capital: 'Gusau',
    zone: 'North West',
    majorCities: ['Gusau', 'Kaura Namoda', 'Talata Mafara', 'Anka', 'Bungudu']
  },

  // South East States
  {
    name: 'Abia',
    capital: 'Umuahia',
    zone: 'South East',
    majorCities: ['Umuahia', 'Aba', 'Arochukwu', 'Ohafia', 'Bende']
  },
  {
    name: 'Anambra',
    capital: 'Awka',
    zone: 'South East',
    majorCities: ['Awka', 'Onitsha', 'Nnewi', 'Ekwulobia', 'Ihiala']
  },
  {
    name: 'Ebonyi',
    capital: 'Abakaliki',
    zone: 'South East',
    majorCities: ['Abakaliki', 'Afikpo', 'Onueke', 'Uburu', 'Ezza']
  },
  {
    name: 'Enugu',
    capital: 'Enugu',
    zone: 'South East',
    majorCities: ['Enugu', 'Nsukka', 'Oji River', 'Agbani', 'Awgu']
  },
  {
    name: 'Imo',
    capital: 'Owerri',
    zone: 'South East',
    majorCities: ['Owerri', 'Orlu', 'Okigwe', 'Mbaise', 'Oguta']
  },

  // South South States
  {
    name: 'Akwa Ibom',
    capital: 'Uyo',
    zone: 'South South',
    majorCities: ['Uyo', 'Ikot Ekpene', 'Eket', 'Abak', 'Oron']
  },
  {
    name: 'Bayelsa',
    capital: 'Yenagoa',
    zone: 'South South',
    majorCities: ['Yenagoa', 'Brass', 'Ogbia', 'Sagbama', 'Ekeremor']
  },
  {
    name: 'Cross River',
    capital: 'Calabar',
    zone: 'South South',
    majorCities: ['Calabar', 'Ugep', 'Ikom', 'Ogoja', 'Obudu']
  },
  {
    name: 'Delta',
    capital: 'Asaba',
    zone: 'South South',
    majorCities: ['Asaba', 'Warri', 'Sapele', 'Ughelli', 'Agbor']
  },
  {
    name: 'Edo',
    capital: 'Benin City',
    zone: 'South South',
    majorCities: ['Benin City', 'Auchi', 'Uromi', 'Ekpoma', 'Irrua']
  },
  {
    name: 'Rivers',
    capital: 'Port Harcourt',
    zone: 'South South',
    majorCities: ['Port Harcourt', 'Obio-Akpor', 'Bonny', 'Ahoada', 'Omoku']
  },

  // South West States
  {
    name: 'Ekiti',
    capital: 'Ado-Ekiti',
    zone: 'South West',
    majorCities: ['Ado-Ekiti', 'Ikere-Ekiti', 'Oye-Ekiti', 'Ijero-Ekiti', 'Ise-Ekiti']
  },
  {
    name: 'Lagos',
    capital: 'Ikeja',
    zone: 'South West',
    majorCities: [
      'Lagos Island', 'Victoria Island', 'Ikoyi', 'Lekki', 'Ajah', 'Ikeja', 
      'Yaba', 'Surulere', 'Magodo', 'Gbagada', 'Ketu', 'Ikorodu', 'Epe', 
      'Badagry', 'Alaba', 'Festac', 'Isolo', 'Mushin', 'Shomolu', 'Kosofe', 
      'Agege', 'Alimosho', 'Ifako-Ijaiye', 'Oshodi', 'Amuwo-Odofin'
    ]
  },
  {
    name: 'Ogun',
    capital: 'Abeokuta',
    zone: 'South West',
    majorCities: ['Abeokuta', 'Ijebu-Ode', 'Sagamu', 'Ota', 'Ilaro']
  },
  {
    name: 'Ondo',
    capital: 'Akure',
    zone: 'South West',
    majorCities: ['Akure', 'Ondo', 'Owo', 'Ikare', 'Okitipupa']
  },
  {
    name: 'Osun',
    capital: 'Osogbo',
    zone: 'South West',
    majorCities: ['Osogbo', 'Ile-Ife', 'Ilesa', 'Ede', 'Iwo']
  },
  {
    name: 'Oyo',
    capital: 'Ibadan',
    zone: 'South West',
    majorCities: ['Ibadan', 'Ogbomoso', 'Oyo', 'Iseyin', 'Saki']
  }
];

// Flattened list of all locations for search
export const getAllNigerianLocations = (): string[] => {
  const locations: string[] = [];
  
  NIGERIAN_STATES_AND_FCT.forEach(state => {
    // Add state name
    locations.push(state.name);
    // Add capital
    locations.push(state.capital);
    // Add all major cities
    locations.push(...state.majorCities);
  });
  
  // Remove duplicates and sort
  return [...new Set(locations)].sort();
};

// Search function for location autocomplete
export const searchNigerianLocations = (query: string, limit: number = 10): string[] => {
  if (!query || query.length < 2) return [];
  
  const allLocations = getAllNigerianLocations();
  const searchTerm = query.toLowerCase();
  
  // First, find exact matches and starts-with matches
  const exactMatches = allLocations.filter(location => 
    location.toLowerCase().startsWith(searchTerm)
  );
  
  // Then, find contains matches
  const containsMatches = allLocations.filter(location => 
    !location.toLowerCase().startsWith(searchTerm) && 
    location.toLowerCase().includes(searchTerm)
  );
  
  // Combine and limit results
  return [...exactMatches, ...containsMatches].slice(0, limit);
};

// Get state by city name
export const getStateByCity = (cityName: string): NigerianState | null => {
  return NIGERIAN_STATES_AND_FCT.find(state => 
    state.majorCities.some(city => 
      city.toLowerCase() === cityName.toLowerCase()
    ) || state.capital.toLowerCase() === cityName.toLowerCase()
  ) || null;
};

// Get major cities by state name
export const getCitiesByState = (stateName: string): string[] => {
  const state = NIGERIAN_STATES_AND_FCT.find(s => 
    s.name.toLowerCase() === stateName.toLowerCase()
  );
  return state ? [state.capital, ...state.majorCities] : [];
};