import { memo } from 'react'
import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react'

// Live "silk" background for the hero, built on ShaderGradient (MIT, ruucm & stone-skipper).
// This file is only ever loaded through React.lazy, so three.js stays out of the main bundle.
//
// Colours follow the TEXTIME palette: brand gold folds over ink (dark theme)
// or over warm paper (light theme). lightType '3d' avoids downloading remote HDR maps,
// grain is off to save a post-processing pass, and lazyLoad unmounts the canvas
// (freeing its GPU memory) whenever the hero scrolls out of view.
const palettes = {
  dark: { color1: '#ffb549', color2: '#3a2550', color3: '#05050b', brightness: 1.1 },
  light: { color1: '#ffc978', color2: '#f4e2b9', color3: '#f7f4ef', brightness: 1.25 },
}

const HeroShader = ({ theme = 'dark', tier = 'full', preserveDrawingBuffer = false }) => {
  const palette = palettes[theme] || palettes.dark
  const lite = tier !== 'full'

  return (
    <ShaderGradientCanvas
      className="hero-shader__canvas"
      style={{ position: 'absolute', inset: 0 }}
      pixelDensity={lite ? 0.75 : 1}
      fov={45}
      pointerEvents="none"
      lazyLoad
      threshold={0}
      rootMargin="200px"
      preserveDrawingBuffer={preserveDrawingBuffer}
      powerPreference={lite ? 'low-power' : 'default'}
    >
      <ShaderGradient
        control="props"
        type="plane"
        animate="on"
        uSpeed={lite ? 0.12 : 0.18}
        uStrength={2.2}
        uDensity={1.2}
        uFrequency={5.5}
        uAmplitude={1}
        positionX={-0.4}
        positionY={0}
        positionZ={0}
        rotationX={0}
        rotationY={10}
        rotationZ={50}
        color1={palette.color1}
        color2={palette.color2}
        color3={palette.color3}
        reflection={0.1}
        cAzimuthAngle={180}
        cPolarAngle={90}
        cDistance={3.6}
        cameraZoom={1}
        lightType="3d"
        brightness={palette.brightness}
        grain="off"
        enableTransition={false}
      />
    </ShaderGradientCanvas>
  )
}

// memo: ShaderGradient rebuilds its material whenever it re-renders, so only a theme change should reach it.
export default memo(HeroShader)
