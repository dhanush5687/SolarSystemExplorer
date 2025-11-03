import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { Planet } from "./Planet";
import { Sun } from "./Sun";
import { PlanetInfo } from "./PlanetInfo";
import { planetsData, sunData, PlanetData } from "../data/planetData";

export function SolarSystem() {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | typeof sunData | null>(null);

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#000000" }}>
      <Canvas
        camera={{
          position: [0, 30, 50],
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance"
        }}
      >
        <color attach="background" args={["#000000"]} />
        
        <Stars
          radius={300}
          depth={60}
          count={5000}
          factor={7}
          saturation={0}
          fade
          speed={0.5}
        />

        <ambientLight intensity={0.1} />
        
        <Sun onClick={() => setSelectedPlanet(sunData)} />
        
        {planetsData.map((planet) => (
          <Planet
            key={planet.name}
            data={planet}
            onClick={() => setSelectedPlanet(planet)}
          />
        ))}

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={150}
          zoomSpeed={0.8}
          rotateSpeed={0.5}
        />
      </Canvas>

      <div className="fixed top-4 left-4 bg-black/80 backdrop-blur-md border-2 border-white/20 rounded-xl p-4 text-white shadow-xl z-10">
        <h1 className="text-2xl font-bold mb-2">Solar System Explorer</h1>
        <p className="text-sm text-white/70 mb-1">Click on any planet or the Sun to learn more</p>
        <p className="text-xs text-white/50">Drag to rotate • Scroll to zoom • Right-click to pan</p>
      </div>

      <PlanetInfo
        planet={selectedPlanet}
        onClose={() => setSelectedPlanet(null)}
      />
    </div>
  );
}
