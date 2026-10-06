import { ImageResponse } from 'next/og';


export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 21,
          background: '#030103',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: 900,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          letterSpacing: '-0.06em',
          borderRadius: 4,
        }}
      >
        8D
      </div>
    ),
    {
      ...size,
    }
  );
}
