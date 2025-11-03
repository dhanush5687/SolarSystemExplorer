export interface PlanetData {
  name: string;
  size: number;
  color: string;
  orbitRadius: number;
  orbitSpeed: number;
  facts: {
    diameter: string;
    distanceFromSun: string;
    orbitalPeriod: string;
    surfaceTemperature: string;
    moons: string;
    composition: string;
    funFact: string;
  };
}

export const sunData = {
  name: "Sun",
  size: 4,
  color: "#FDB813",
  facts: {
    diameter: "1,391,000 km",
    distanceFromSun: "0 km (center of solar system)",
    orbitalPeriod: "N/A",
    surfaceTemperature: "5,500°C",
    moons: "N/A",
    composition: "Hydrogen (73%), Helium (25%), other elements (2%)",
    funFact: "The Sun contains 99.86% of the mass in the Solar System and could fit 1.3 million Earths inside it!"
  }
};

export const planetsData: PlanetData[] = [
  {
    name: "Mercury",
    size: 0.4,
    color: "#8C7853",
    orbitRadius: 6,
    orbitSpeed: 0.04,
    facts: {
      diameter: "4,879 km",
      distanceFromSun: "57.9 million km",
      orbitalPeriod: "88 Earth days",
      surfaceTemperature: "-173°C to 427°C",
      moons: "0",
      composition: "Rocky planet with iron core",
      funFact: "Mercury has no atmosphere and experiences the most extreme temperature variations in the solar system!"
    }
  },
  {
    name: "Venus",
    size: 0.9,
    color: "#FFC649",
    orbitRadius: 9,
    orbitSpeed: 0.015,
    facts: {
      diameter: "12,104 km",
      distanceFromSun: "108.2 million km",
      orbitalPeriod: "225 Earth days",
      surfaceTemperature: "462°C (constant)",
      moons: "0",
      composition: "Rocky planet with thick CO2 atmosphere",
      funFact: "Venus rotates backwards compared to other planets and is the hottest planet despite being farther from the Sun than Mercury!"
    }
  },
  {
    name: "Earth",
    size: 1,
    color: "#4A90E2",
    orbitRadius: 12,
    orbitSpeed: 0.01,
    facts: {
      diameter: "12,742 km",
      distanceFromSun: "149.6 million km",
      orbitalPeriod: "365.25 days",
      surfaceTemperature: "-88°C to 58°C",
      moons: "1 (The Moon)",
      composition: "Rocky planet with nitrogen-oxygen atmosphere",
      funFact: "Earth is the only known planet with liquid water on its surface and the only one confirmed to support life!"
    }
  },
  {
    name: "Mars",
    size: 0.5,
    color: "#E27B58",
    orbitRadius: 15,
    orbitSpeed: 0.008,
    facts: {
      diameter: "6,779 km",
      distanceFromSun: "227.9 million km",
      orbitalPeriod: "687 Earth days",
      surfaceTemperature: "-87°C to -5°C",
      moons: "2 (Phobos and Deimos)",
      composition: "Rocky planet with thin CO2 atmosphere",
      funFact: "Mars has the largest volcano in the solar system, Olympus Mons, which is about 3 times taller than Mount Everest!"
    }
  },
  {
    name: "Jupiter",
    size: 2.5,
    color: "#C88B3A",
    orbitRadius: 22,
    orbitSpeed: 0.002,
    facts: {
      diameter: "139,820 km",
      distanceFromSun: "778.5 million km",
      orbitalPeriod: "12 Earth years",
      surfaceTemperature: "-108°C (cloud tops)",
      moons: "95+ known moons",
      composition: "Gas giant (hydrogen and helium)",
      funFact: "Jupiter's Great Red Spot is a storm that has been raging for at least 400 years and is larger than Earth!"
    }
  },
  {
    name: "Saturn",
    size: 2.2,
    color: "#FAD5A5",
    orbitRadius: 28,
    orbitSpeed: 0.0009,
    facts: {
      diameter: "116,460 km",
      distanceFromSun: "1.43 billion km",
      orbitalPeriod: "29 Earth years",
      surfaceTemperature: "-139°C",
      moons: "146+ known moons",
      composition: "Gas giant with prominent ring system",
      funFact: "Saturn's rings are made of billions of ice particles ranging in size from tiny grains to house-sized chunks!"
    }
  },
  {
    name: "Uranus",
    size: 1.5,
    color: "#4FD0E7",
    orbitRadius: 35,
    orbitSpeed: 0.0004,
    facts: {
      diameter: "50,724 km",
      distanceFromSun: "2.87 billion km",
      orbitalPeriod: "84 Earth years",
      surfaceTemperature: "-197°C",
      moons: "27 known moons",
      composition: "Ice giant (water, methane, ammonia)",
      funFact: "Uranus rotates on its side with an axial tilt of 98 degrees, possibly due to a massive collision long ago!"
    }
  },
  {
    name: "Neptune",
    size: 1.5,
    color: "#5B5DDF",
    orbitRadius: 40,
    orbitSpeed: 0.0001,
    facts: {
      diameter: "49,244 km",
      distanceFromSun: "4.5 billion km",
      orbitalPeriod: "165 Earth years",
      surfaceTemperature: "-201°C",
      moons: "16+ known moons",
      composition: "Ice giant with supersonic winds",
      funFact: "Neptune has the fastest winds in the solar system, reaching speeds of up to 2,100 km/h!"
    }
  }
];
