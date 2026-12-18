"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import Image from "next/image";
import {
  X,
  RotateCw,
  RotateCcw,
  Maximize2,
  Minimize2,
  Layers,
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
  Box,
} from "lucide-react";
import {
  getMenuItemById,
  type FoodModelKind,
  type IngredientHotspot,
  type PortionKey,
} from "@/data/menu";
import { useCartStore } from "@/store/cartStore";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";
import { formatINR, getPortionOption } from "@/utils/pricing";
import { StudioEnvironment } from "@/scenes/shared/StudioEnvironment";
import { SteamParticles } from "@/scenes/shared/SteamParticles";
import { GoldenParticles } from "@/scenes/shared/GoldenParticles";
import { ChowminBowlModel } from "@/scenes/ChowminScene/ChowminBowlModel";
import { EggRollAssembly } from "@/scenes/RollScene/EggRollAssembly";
import { StarterDishModel } from "@/scenes/shared/StarterDishModel";

function InteractiveDishStage({
  modelKind,
  imagePath,
  exploded,
  hotspots,
  selectedHotspot,
  onSelectHotspot,
  particleCount,
}: {
  modelKind: FoodModelKind;
  imagePath: string;
  exploded: boolean;
  hotspots: IngredientHotspot[];
  selectedHotspot: string | null;
  onSelectHotspot: (id: string | null) => void;
  particleCount: number;
}) {
  const explodeVal = exploded ? 1 : 0;

  const renderDish = () => {
    switch (modelKind) {
      case "bowl-veg-chowmin":
      case "bowl-special-veg":
        return (
          <ChowminBowlModel
            variant={modelKind === "bowl-special-veg" ? "special-veg" : "veg"}
            withChopsticks
            autoRotateSpeed={0}
            explodeFactor={explodeVal}
            particleCount={particleCount}
          />
        );
      case "bowl-egg-chowmin":
        return (
          <ChowminBowlModel
            variant="egg"
            withChopsticks={false}
            autoRotateSpeed={0}
            explodeFactor={explodeVal}
            particleCount={particleCount}
          />
        );
      case "bowl-chicken-chowmin":
      case "bowl-special-non-veg":
        return (
          <ChowminBowlModel
            variant={modelKind === "bowl-special-non-veg" ? "special-non-veg" : "chicken"}
            withChopsticks
            autoRotateSpeed={0}
            explodeFactor={explodeVal}
            particleCount={particleCount}
          />
        );
      case "roll-veg":
        return (
          <EggRollAssembly
            assemblyProgress={exploded ? 0.15 : 1}
            autoRotate={false}
            hasEgg={false}
            hasChicken={false}
            isLachha={false}
            imagePath={imagePath}
          />
        );
      case "roll-egg":
        return (
          <EggRollAssembly
            assemblyProgress={exploded ? 0.15 : 1}
            autoRotate={false}
            hasEgg
            hasChicken={false}
            isLachha={false}
            imagePath={imagePath}
          />
        );
      case "roll-lachha-egg":
      case "roll-lachha-60":
        return (
          <EggRollAssembly
            assemblyProgress={exploded ? 0.15 : 0.9}
            autoRotate={false}
            hasEgg
            hasChicken={false}
            isLachha
            imagePath={imagePath}
          />
        );
      case "roll-chicken-egg":
        return (
          <EggRollAssembly
            assemblyProgress={exploded ? 0.15 : 0.95}
            autoRotate={false}
            hasEgg
            hasChicken
            isLachha={false}
            imagePath={imagePath}
          />
        );
      case "starter-chicken-chilli":
      case "starter-manchurian":
        return (
          <StarterDishModel
            kind={modelKind}
            exploded={exploded}
            particleCount={particleCount}
            animateMotion={false}
          />
        );
    }
  };

  return (
    <group scale={1.15}>
      {renderDish()}
      <GoldenParticles count={18} radius={2.1} speed={0.2} />

      {hotspots.map((spot) => {
        const pos: [number, number, number] = exploded
          ? [
              spot.position[0] + spot.explodeOffset[0],
              spot.position[1] + spot.explodeOffset[1],
              spot.position[2] + spot.explodeOffset[2],
            ]
          : spot.position;
        const isSelected = selectedHotspot === spot.id;

        return (
          <Html key={spot.id} position={pos} center distanceFactor={5}>
            <div className="relative">
              <button
                type="button"
                onClick={() => onSelectHotspot(isSelected ? null : spot.id)}
                aria-label={`Inspect ${spot.name}`}
                className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold transition ${
                  isSelected
                    ? "border-[#FFF5DF] bg-[#FFD166] text-[#080B10]"
                    : "border-[#FFD166] bg-[#080B10]/85 text-[#FFD166] hover:scale-110"
                }`}
              >
                +
              </button>
              {isSelected && (
                <div className="absolute bottom-8 left-1/2 w-48 -translate-x-1/2 border border-[#D4AF37]/50 bg-[#080B10]/95 p-2.5 text-left shadow-xl backdrop-blur-md">
                  <p className="text-xs font-semibold text-[#FFD166]">{spot.name}</p>
                  <p className="mt-1 text-[11px] leading-snug text-[#A5A5A5]">
                    {spot.note}
                  </p>
                </div>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

export function FoodViewerModal() {
  const activeId = useCartStore((s) => s.activeViewerItemId);
  const closeViewer = useCartStore((s) => s.closeViewer);
  const addItem = useCartStore((s) => s.addItem);
  const openCheckout = useCartStore((s) => s.openCheckout);
  const perf = useDevicePerformance();

  const item = activeId ? getMenuItemById(activeId) : undefined;
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [portionKey, setPortionKey] = useState<PortionKey>("single");
  const [quantity, setQuantity] = useState(1);
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [showPhoto, setShowPhoto] = useState(false);

  useEffect(() => {
    if (item) {
      setPortionKey(item.portionOptions[0].key);
      setQuantity(1);
      setExploded(false);
      setSelectedHotspot(null);
      setAutoRotate(!perf.reducedMotion);
      setShowPhoto(false);
    }
  }, [item, perf.reducedMotion]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, closeViewer]);

  if (!item) return null;

  const activePortion = getPortionOption(item, portionKey);
  const lineTotal = activePortion.price * quantity;

  const resetCamera = () => {
    controlsRef.current?.reset();
  };

  const toggleFullscreen = async () => {
    if (!modalRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await modalRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-product-title"
      className="fixed inset-0 z-50 flex flex-col bg-[#080B10]/98 backdrop-blur-lg lg:flex-row"
    >
      <button
        type="button"
        onClick={closeViewer}
        aria-label="Close 3D viewer"
        className="absolute top-4 right-4 z-30 flex h-11 w-11 items-center justify-center border border-[#D4AF37]/40 bg-[#0B121D]/90 text-[#FFF5E1] transition hover:border-[#FFD166] hover:text-[#FFD166]"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Left: Reusable Single WebGL 360° Canvas / Studio Photo Comparison */}
      <div className="relative h-[44svh] w-full shrink-0 bg-[radial-gradient(circle_at_center,#111927_0%,#080B10_75%)] lg:h-auto lg:flex-1">
        <div className="pointer-events-none absolute top-5 left-5 z-20">
          <span className="inline-flex items-center gap-2 border border-[#D4AF37]/30 bg-[#080B10]/85 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-[#FFD166]">
            <RotateCw className="h-3.5 w-3.5" />
            Interactive 360° 3D Studio
          </span>
        </div>

        {perf.webglSupported && !showPhoto ? (
          <Canvas
            shadows
            dpr={perf.dpr}
            camera={{ position: [0, 1.4, 3.1], fov: 38 }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.18,
            }}
          >
            <StudioEnvironment />
            <ambientLight intensity={0.55} />
            <spotLight
              position={[3.5, 5, 3.5]}
              angle={0.48}
              penumbra={0.65}
              intensity={4.5}
              color="#FFD166"
              castShadow
            />
            <pointLight position={[-3, 2, -2]} intensity={2.3} color="#D93824" />

            <InteractiveDishStage
              modelKind={item.modelKind}
              imagePath={item.imagePath}
              exploded={exploded}
              hotspots={item.hotspots}
              selectedHotspot={selectedHotspot}
              onSelectHotspot={setSelectedHotspot}
              particleCount={Math.round(30 * perf.particleScale)}
            />

            <ContactShadows
              position={[0, -0.58, 0]}
              opacity={0.72}
              scale={5}
              blur={2.2}
            />

            <OrbitControls
              ref={controlsRef}
              enableDamping
              dampingFactor={0.07}
              autoRotate={autoRotate}
              autoRotateSpeed={1.25}
              minDistance={1.8}
              maxDistance={5.2}
              minPolarAngle={0.35}
              maxPolarAngle={Math.PI / 1.85}
            />
          </Canvas>
        ) : (
          <div className="flex h-full w-full items-center justify-center p-8">
            <div className="relative h-72 w-72 overflow-hidden rounded-full border border-[#D4AF37]/45 shadow-[0_32px_90px_rgba(0,0,0,0.9)] sm:h-96 sm:w-96">
              <Image
                src={item.imagePath}
                alt={item.name}
                fill
                className="object-cover"
                sizes="384px"
              />
            </div>
          </div>
        )}

        {/* Viewer Controls Toolbar */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 border border-[#D4AF37]/30 bg-[#080B10]/90 px-3 py-2 backdrop-blur-md">
          {perf.webglSupported && (
            <button
              type="button"
              onClick={() => setShowPhoto((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-[#D4AF37]/30 px-2.5 py-1 text-xs text-[#FFD166] hover:border-[#FFD166]"
            >
              {showPhoto ? <Box className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>{showPhoto ? "3D Model" : "Studio Photo"}</span>
            </button>
          )}

          {!showPhoto && (
            <>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#FFF5E1] hover:text-[#FFD166]"
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{autoRotate ? "Pause" : "Rotate"}</span>
              </button>

              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs transition ${
                  exploded
                    ? "bg-[#D4AF37] font-semibold text-[#080B10]"
                    : "text-[#FFF5E1] hover:text-[#FFD166]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Explode Layers</span>
              </button>

              <button
                type="button"
                onClick={resetCamera}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#FFF5E1] hover:text-[#FFD166]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#FFF5E1] hover:text-[#FFD166]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Fullscreen</span>
          </button>
        </div>
      </div>

      {/* Right: Product Info & Ordering Controls */}
      <aside className="flex flex-1 flex-col justify-between overflow-y-auto border-t border-[#D4AF37]/25 bg-[#0B121D] px-5 pt-5 pb-8 sm:px-8 sm:pt-8 lg:w-[420px] lg:flex-none lg:border-t-0 lg:border-l lg:pb-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
            {item.categoryLabel}
          </p>
          <h2
            id="viewer-product-title"
            className="mt-2 font-display text-3xl font-bold text-[#FFF5E1]"
          >
            {item.name}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A5A5A5]">
            {item.description}
          </p>

          {item.variantNote && (
            <p className="mt-3 border-l-2 border-[#FFD166] pl-3 text-xs text-[#FFD166]">
              {item.variantNote}
            </p>
          )}

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A5A5A5]">
              Key Elements (Tap + pins in 3D)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.configurableIngredients.map((ing) => (
                <span
                  key={ing}
                  className="border border-[#D4AF37]/25 bg-[#111927] px-2.5 py-1 text-xs text-[#FFF5E1]"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A5A5A5]">
              Select Portion
            </p>
            <div className="mt-2 flex gap-2.5">
              {item.portionOptions.map((opt) => {
                const active = opt.key === activePortion.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPortionKey(opt.key)}
                    className={`flex-1 border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                      active
                        ? "border-[#FFD166] bg-[#D4AF37] text-[#080B10]"
                        : "border-[#D4AF37]/30 bg-[#111927] text-[#FFF5E1] hover:border-[#D4AF37]"
                    }`}
                  >
                    {opt.label} • {formatINR(opt.price)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[#D4AF37]/20 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#A5A5A5]">Price</p>
              <p className="font-display text-3xl font-bold text-[#FFD166]">
                {formatINR(lineTotal)}
              </p>
            </div>

            <div className="flex items-center border border-[#D4AF37]/35 bg-[#111927]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-[#FFF5E1] hover:text-[#FFD166]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-bold text-[#FFF5E1]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-3 text-[#FFF5E1] hover:text-[#FFD166]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => addItem(item, activePortion.key, quantity)}
              className="inline-flex items-center justify-center gap-2 border border-[#D4AF37] bg-transparent px-4 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FFD166] transition hover:bg-[#D4AF37]/15"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                addItem(item, activePortion.key, quantity);
                closeViewer();
                openCheckout();
              }}
              className="inline-flex items-center justify-center gap-2 border border-[#25D366] bg-[#25D366] px-4 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#080B10] transition hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Order Now</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
