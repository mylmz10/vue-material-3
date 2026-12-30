// Wide enough for any screen. The path is longer than the bar, which clips it.
const LINEAR_LENGTH = 5120;

const round = (number) => Number(number.toFixed(2));

// A wave along the x axis. Its `pathLength` equals its width, so dashes can use horizontal pixels.
export const linearWave = (wavelength, amplitude) => {
  const half = wavelength / 2;
  // Control points of the cubic curve that comes closest to half a sine wave.
  const [x1, x2, y] = [round(half * 0.364), round(half * 0.636), round((amplitude * 4) / 3)];
  const wave = `s${x2} ${y} ${half} 0s${x2}-${y} ${half} 0`;
  return { d: `M0 0c${x1}-${y} ${x2}-${y} ${half} 0${wave.repeat(LINEAR_LENGTH / wavelength)}`, length: LINEAR_LENGTH + half };
};

const STEPS = 20;

// A circle with waves, clockwise from the top. It goes one wave past the full turn, which leaves room for the wave to travel.
export const circularWave = ({ size, radius, waves, amplitude }) => {
  const points = Array.from({ length: (waves + 1) * STEPS + 1 }, (_, index) => {
    const angle = (index / (waves * STEPS)) * 2 * Math.PI;
    const distance = radius + amplitude * Math.cos(waves * angle);
    return `${round(size / 2 + distance * Math.sin(angle))} ${round(size / 2 - distance * Math.cos(angle))}`;
  });
  return { d: `M${points.join('L')}`, length: 100 + 100 / waves };
};

// The wave flattens near both ends.
export const hasWave = (value) => value > 10 && value < 95;
