import type { ArchetypeId } from '../../types/wrapped';

interface ServiceEmblemProps {
  archetypeId: ArchetypeId;
  size?: number;
}

export function ServiceEmblem({ archetypeId, size = 64 }: ServiceEmblemProps) {
  const getEmblem = (id: ArchetypeId) => {
    const emblems: Record<ArchetypeId, JSX.Element> = {
      root_account: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="3" />
          <circle cx="50" cy="50" r="8" fill="currentColor" />
          <line x1="50" y1="50" x2="50" y2="20" stroke="currentColor" strokeWidth="3" />
          <circle cx="50" cy="20" r="6" fill="currentColor" />
        </svg>
      ),
      ec2_reserved: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="30" width="60" height="40" rx="4" stroke="currentColor" strokeWidth="3" />
          <line x1="30" y1="45" x2="70" y2="45" stroke="currentColor" strokeWidth="2" />
          <line x1="30" y1="55" x2="70" y2="55" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
      lambda_cold_start: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 28 24 H 42 L 72 78 H 80 M 52 46 L 30 78" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      s3_glacier: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 50 20 L 70 40 L 60 40 L 60 70 L 40 70 L 40 40 L 30 40 Z" fill="currentColor" opacity="0.3" />
          <path d="M 50 20 L 70 40 L 60 40 L 60 70 L 40 70 L 40 40 L 30 40 Z" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
      spot_instance: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon points="50,25 65,45 80,40 70,60 85,70 50,75 15,70 30,60 20,40 35,45" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      ),
      cloudfront_edge: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="2" />
          <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="2" />
          <circle cx="50" cy="50" r="6" fill="currentColor" />
        </svg>
      ),
      fresh_iam: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="40" r="15" stroke="currentColor" strokeWidth="2.5" />
          <path d="M 30 70 Q 50 55, 70 70" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      ),
      auto_scaling: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="25" y="35" width="20" height="30" stroke="currentColor" strokeWidth="2" />
          <rect x="50" y="25" width="20" height="50" stroke="currentColor" strokeWidth="2" />
          <rect x="75" y="40" width="20" height="25" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
      cloudwatch_lurker: (
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="50" r="12" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="60" cy="50" r="12" stroke="currentColor" strokeWidth="2.5" />
          <line x1="52" y1="50" x2="48" y2="50" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      ),
    };
    return emblems[id] || emblems.fresh_iam;
  };

  return (
    <div style={{ width: `${size}px`, height: `${size}px` }}>
      {getEmblem(archetypeId)}
    </div>
  );
}
