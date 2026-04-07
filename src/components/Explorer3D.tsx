import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Text, Float, PerspectiveCamera, Sky, Stars, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Building2, Info, ShoppingCart, X, ShieldAlert, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { TilesRenderer } from '3d-tiles-renderer';

// --- Constants ---
const SAN_BARTOLO_COORDS = {
  lat: -12.3916, // More precise center for the macro-lot
  lon: -76.7785,
  alt: 45 // San Bartolo is slightly above sea level
};

// 5 Hectares = 50,000 m2. 
// A square of ~224m x 224m.
// If we want a grid of 500 parcels (100m2 each), it would be ~22x23.
// Let's use a 20x25 grid of 10m x 10m parcels (approx 5 hectares).

// --- Components ---

function GoogleMapsTiles({ onGroupReady }: { onGroupReady: (group: THREE.Group) => void }) {
  const { camera, gl } = useThree();
  const tilesRendererRef = useRef<TilesRenderer | null>(null);
  const groupRef = useRef<THREE.Group>(null!);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey === "YOUR_GOOGLE_MAPS_API_KEY") {
      console.warn("VITE_GOOGLE_MAPS_API_KEY is missing. 3D Tiles will not load.");
    }
    
    const url = `https://tile.googleapis.com/v1/3dtiles/datasets/google_photorealistic_3d_tiles/tileset?key=${apiKey}`;
    
    const tiles = new TilesRenderer(url);
    tiles.setCamera(camera);
    tiles.setResolutionFromRenderer(camera, gl);
    
    // Optimization: Adjust error threshold for better performance
    tiles.errorTarget = 16; // Balanced for FPS
    
    // Centering logic using WGS84 to ECEF
    const lat = SAN_BARTOLO_COORDS.lat * (Math.PI / 180);
    const lon = SAN_BARTOLO_COORDS.lon * (Math.PI / 180);
    const a = 6378137;
    const f = 1 / 298.257223563;
    const b = a * (1 - f);
    const e2 = (a * a - b * b) / (a * a);
    const N = a / Math.sqrt(1 - e2 * Math.sin(lat) * Math.sin(lat));
    
    const h = SAN_BARTOLO_COORDS.alt;
    const x = (N + h) * Math.cos(lat) * Math.cos(lon);
    const y = (N + h) * Math.cos(lat) * Math.sin(lon);
    const z = (N * (1 - e2) + h) * Math.sin(lat);
    
    tiles.group.position.set(-x, -z, y); 
    tiles.group.rotation.set(-Math.PI / 2, 0, 0);
    tiles.group.updateMatrixWorld();
    
    tilesRendererRef.current = tiles;
    groupRef.current.add(tiles.group);
    onGroupReady(tiles.group);

    return () => {
      tiles.dispose();
      if (groupRef.current) groupRef.current.remove(tiles.group);
    };
  }, [camera, gl, onGroupReady]);

  useFrame(() => {
    if (tilesRendererRef.current) {
      tilesRendererRef.current.update();
    }
  });

  return <group ref={groupRef} />;
}

function Terrain() {
  return <GoogleMapsTiles />;
}

interface ParcelProps {
  position: [number, number, number];
  id: string;
  onSelect: (id: string | null) => void;
  isSelected: boolean;
  status?: string;
  args?: [number, number, number];
}

function Parcel({ position, id, onSelect, isSelected, status, args = [1.8, 0.4, 1.8] }: ParcelProps) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null!);

  const isSold = status === 'SOLD';

  useFrame((state) => {
    if (isSelected && !isSold) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1 + 0.2;
    } else {
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, position[1], 0.1);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={() => !isSold && setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      castShadow
    >
      <boxGeometry args={args} />
      <meshStandardMaterial 
        color={isSold ? "#ef4444" : isSelected ? "#10b981" : hovered ? "#34d399" : "#B59410"} 
        emissive={isSold ? "#ef4444" : isSelected ? "#10b981" : hovered ? "#34d399" : "#000000"}
        emissiveIntensity={hovered || isSelected || isSold ? 0.5 : 0}
        transparent
        opacity={isSold ? 0.9 : 0.8}
      />
      {isSelected && !isSold && (
        <pointLight position={[0, 1, 0]} color="#10b981" intensity={2} distance={5} />
      )}
    </mesh>
  );
}

function TokenGrid({ onSelect, selectedId, parcelStatuses, terrainGroup }: { onSelect: (id: string | null) => void, selectedId: string | null, parcelStatuses: Record<string, any>, terrainGroup: THREE.Group }) {
  const [parcels, setParcels] = useState<any[]>([]);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const down = useMemo(() => new THREE.Vector3(0, -1, 0), []);

  useEffect(() => {
    const items = [];
    const rows = 20;
    const cols = 25;
    const spacing = 10.5;
    
    for (let x = 0; x < rows; x++) {
      for (let z = 0; z < cols; z++) {
        const index = x * cols + z + 1;
        const parcelId = `SB-${index.toString().padStart(5, '0')}`;
        items.push({
          id: parcelId,
          basePosition: [
            (x - rows / 2) * spacing, 
            100, // Start high for raycasting
            (z - cols / 2) * spacing
          ] as [number, number, number],
          position: [
            (x - rows / 2) * spacing, 
            0.5, 
            (z - cols / 2) * spacing
          ] as [number, number, number]
        });
      }
    }
    setParcels(items);
  }, []);

  // Periodic height adjustment to snap to terrain as it loads
  useFrame((state) => {
    if (state.clock.elapsedTime % 2 < 0.1 && terrainGroup.children.length > 0) {
      setParcels(prev => prev.map(p => {
        raycaster.set(new THREE.Vector3(p.basePosition[0], 200, p.basePosition[2]), down);
        const intersects = raycaster.intersectObjects(terrainGroup.children, true);
        if (intersects.length > 0) {
          return { ...p, position: [p.basePosition[0], intersects[0].point.y + 0.1, p.basePosition[2]] };
        }
        return p;
      }));
    }
  });

  return (
    <group>
      {parcels.map((p) => (
        <Parcel 
          key={p.id} 
          id={p.id} 
          position={p.position} 
          onSelect={onSelect} 
          isSelected={selectedId === p.id}
          status={parcelStatuses[p.id]?.status}
          args={[10, 0.2, 10]}
        />
      ))}
    </group>
  );
}

// --- Main View ---

export default function Explorer3D() {
  const { profile } = useAuth();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [parcelStatuses, setParcelStatuses] = useState<Record<string, any>>({});
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [terrainGroup, setTerrainGroup] = useState<THREE.Group | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate loading progress for the 3D model and inventory
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setIsLoaded(true), 500);
      }
      setLoadingProgress(progress);
    }, 200);

    const unsubscribe = onSnapshot(collection(db, 'parcels'), (snapshot) => {
      const statuses: Record<string, any> = {};
      snapshot.docs.forEach(doc => {
        statuses[doc.id] = doc.data();
      });
      setParcelStatuses(statuses);
    }, (error) => {
      console.error("Parcels snapshot error:", error);
    });
    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, []);

  const handleInvest = async () => {
    if (profile?.kycStatus !== 'verified') {
      return;
    }

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: profile?.uid, 
          tokenCount: 1,
          parcelId: selectedId
        }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Error al iniciar el pago: " + (data.error || "Desconocido"));
      }
    } catch (error) {
      console.error("Checkout Error:", error);
    }
  };

  const selectedParcelStatus = selectedId !== null ? parcelStatuses[selectedId]?.status : null;
  const isSold = selectedParcelStatus === 'SOLD';

  return (
    <div className="h-[calc(100vh-160px)] relative rounded-2xl overflow-hidden border border-slate-200 shadow-2xl bg-brand-navy">
      {/* Loading Screen */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-brand-navy flex flex-col items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 gold-gradient rounded-2xl flex items-center justify-center mb-8 shadow-2xl"
            >
              <Building2 className="text-white" size={40} />
            </motion.div>
            
            <div className="w-64 space-y-4">
              <div className="flex justify-between text-xs font-bold text-brand-gold uppercase tracking-widest">
                <span>Cargando Gemelo Digital</span>
                <span>{Math.round(loadingProgress)}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-brand-gold"
                  initial={{ width: 0 }}
                  animate={{ width: `${loadingProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 text-center italic">
                Descargando inventario de parcelas y renderizando entorno 3D...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Canvas */}
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[150, 150, 150]} fov={50} />
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={20} 
          maxDistance={500}
          target={[0, 0, 0]}
        />
        
        {/* Environment */}
        <Sky sunPosition={[100, 20, 100]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ambientLight intensity={0.5} />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="sunset" />

        {/* Scene */}
        <GoogleMapsTiles onGroupReady={setTerrainGroup} />
        {terrainGroup && (
          <TokenGrid 
            onSelect={setSelectedId} 
            selectedId={selectedId} 
            parcelStatuses={parcelStatuses} 
            terrainGroup={terrainGroup}
          />
        )}

        {/* Selected Parcel Info (3D Overlay) */}
        {selectedId !== null && (
          <Html position={[0, 5, 0]} center>
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                className="w-72 glass-card p-6 border-brand-gold/30 shadow-2xl bg-white/95"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 gold-gradient rounded flex items-center justify-center">
                      <Building2 className="text-white" size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-brand-navy">Parcela #{selectedId}</h4>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">San Bartolo, PE</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedId(null)} className="text-slate-400 hover:text-brand-navy">
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Área Estimada</span>
                    <span className="font-bold text-brand-navy">1.00 m²</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Valor Actual</span>
                    <span className="font-bold text-brand-gold">120.00 USD</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Estado</span>
                    <span className={cn("font-bold", isSold ? "text-red-500" : "text-green-600")}>
                      {isSold ? "VENDIDA" : "Disponible"}
                    </span>
                  </div>
                </div>

                {isSold ? (
                  <div className="bg-slate-100 p-3 rounded-lg text-center">
                    <p className="text-xs font-bold text-slate-500">Esta parcela ya ha sido adquirida.</p>
                  </div>
                ) : profile?.kycStatus === 'verified' ? (
                  <button 
                    onClick={handleInvest}
                    className="w-full gold-gradient text-white py-2 rounded-lg text-sm font-bold shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={16} />
                    Adquirir Fracción
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg flex items-start gap-2">
                      <ShieldAlert className="text-amber-600 shrink-0" size={14} />
                      <p className="text-[10px] text-amber-700 leading-tight">
                        Por seguridad normativa y protección del inversor, debe completar su validación de identidad antes de adquirir activos.
                      </p>
                    </div>
                    <button 
                      onClick={() => navigate('/kyc')}
                      className="w-full bg-brand-navy text-white py-2 rounded-lg text-sm font-bold shadow-lg hover:bg-brand-navy/90 transition-all flex items-center justify-center gap-2"
                    >
                      Validar Identidad Ahora
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </Html>
        )}
      </Canvas>

      {/* Overlay UI */}
      <div className="absolute top-6 left-6 pointer-events-none space-y-4">
        <div className="glass-card p-4 bg-white/90 backdrop-blur-md border-white/20 shadow-xl pointer-events-auto">
          <h2 className="text-lg font-bold text-brand-navy flex items-center gap-2">
            <MapPin className="text-brand-gold" size={20} />
            Explorador 3D PachaNova
          </h2>
          <p className="text-xs text-slate-500 mt-1">Gemelo Digital del Proyecto San Bartolo</p>
        </div>

        <div className="glass-card p-3 bg-white/90 backdrop-blur-md border-white/20 shadow-lg w-fit pointer-events-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-brand-navy flex items-center justify-center">
            <Compass className="text-brand-gold animate-pulse" size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-brand-navy uppercase tracking-tighter">Orientación Norte</p>
            <p className="text-[9px] text-slate-400">Alineación Cardinal Activa</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 pointer-events-none">
        <div className="glass-card p-4 bg-brand-navy/90 text-white border-white/10 shadow-xl max-w-xs">
          <div className="flex items-start gap-3">
            <Info className="text-brand-gold shrink-0 mt-1" size={16} />
            <div>
              <p className="text-xs font-medium leading-relaxed">
                Navegue por el terreno y seleccione una parcela para ver detalles de tokenización y rendimiento proyectado.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
