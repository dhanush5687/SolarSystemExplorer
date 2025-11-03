import { X } from "lucide-react";
import { PlanetData, sunData } from "../data/planetData";

interface PlanetInfoProps {
  planet: PlanetData | typeof sunData | null;
  onClose: () => void;
}

export function PlanetInfo({ planet, onClose }: PlanetInfoProps) {
  if (!planet) return null;

  return (
    <div className="fixed top-4 right-4 w-96 bg-black/90 backdrop-blur-md border-2 border-white/20 rounded-xl p-6 text-white shadow-2xl z-10 animate-in fade-in slide-in-from-right duration-300">
      <div className="flex items-start justify-between mb-4">
        <h2 className="text-3xl font-bold" style={{ color: planet.color || "#FDB813" }}>
          {planet.name}
        </h2>
        <button
          onClick={onClose}
          className="text-white/70 hover:text-white transition-colors p-1 hover:bg-white/10 rounded"
        >
          <X size={24} />
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <div className="text-white/50 uppercase text-xs font-semibold mb-1">Diameter</div>
          <div className="text-white">{planet.facts.diameter}</div>
        </div>

        <div>
          <div className="text-white/50 uppercase text-xs font-semibold mb-1">Distance from Sun</div>
          <div className="text-white">{planet.facts.distanceFromSun}</div>
        </div>

        <div>
          <div className="text-white/50 uppercase text-xs font-semibold mb-1">Orbital Period</div>
          <div className="text-white">{planet.facts.orbitalPeriod}</div>
        </div>

        <div>
          <div className="text-white/50 uppercase text-xs font-semibold mb-1">Surface Temperature</div>
          <div className="text-white">{planet.facts.surfaceTemperature}</div>
        </div>

        <div>
          <div className="text-white/50 uppercase text-xs font-semibold mb-1">Moons</div>
          <div className="text-white">{planet.facts.moons}</div>
        </div>

        <div>
          <div className="text-white/50 uppercase text-xs font-semibold mb-1">Composition</div>
          <div className="text-white">{planet.facts.composition}</div>
        </div>

        <div className="pt-2 mt-2 border-t border-white/20">
          <div className="text-white/50 uppercase text-xs font-semibold mb-2">Fun Fact</div>
          <div className="text-white/90 italic">{planet.facts.funFact}</div>
        </div>
      </div>
    </div>
  );
}
