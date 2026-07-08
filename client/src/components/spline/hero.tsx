import Spline from '@splinetool/react-spline';
import { useState } from 'react';

const SplineHero = () => {
  const [loaded, setLoaded] = useState(false);

  const handleLoad = () => {
    setLoaded(true);
    window.dispatchEvent(new Event('spline_loaded'));
  };

  return (
    <div className={`spline-hero ${loaded ? 'spline-hero--loaded' : ''}`}>
      <Spline 
        scene="https://prod.spline.design/gbzk2zSwOIPczW98/scene.splinecode" 
        onLoad={handleLoad}
      />
    </div>
  );
};

export default SplineHero;
