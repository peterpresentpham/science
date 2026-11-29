'use client';

import { createViewer, type GLViewer } from '3dmol';
import { useEffect, useRef } from 'react';

import { type DomainId, IGG_CHAINS, IGG_DOMAINS } from '@/lib/bio';

import { type ColorMode, domainKey, KEY_COLORS } from './colors';

const GLYCAN = '#a3a3a3';
const DIM = '#5b6472';

/**
 * Lớp vẽ 3D kháng thể bằng 3Dmol.js. Chỉ được import động (next/dynamic) nên 3Dmol nằm trong chunk
 * riêng, tải khi người xem cuộn tới.
 */
export default function AntibodyMol({
  pdb,
  mode,
  focus,
  glycans,
  spin,
  label,
  onPick,
}: {
  pdb: string;
  mode: ColorMode;
  /** Vùng đang chọn: các vùng khác tô mờ */
  focus: DomainId | null;
  glycans: boolean;
  spin: boolean;
  label: string;
  onPick: (d: DomainId) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<GLViewer | null>(null);
  const pick = useRef(onPick);
  useEffect(() => {
    pick.current = onPick;
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const v = createViewer(el, { backgroundColor: 'white', backgroundAlpha: 0, antialias: true });
    viewer.current = v;
    v.addModel(pdb, 'pdb');
    v.setClickable({}, true, (atom: { chain: string; resi: number; hetflag?: boolean }) => {
      if (atom.hetflag) return;
      const chain = IGG_CHAINS.heavy.includes(atom.chain) ? 'heavy' : 'light';
      const d = IGG_DOMAINS.find(
        (d) => d.chain === chain && atom.resi >= d.from && atom.resi <= d.to
      );
      if (d) pick.current(d.id);
    });
    v.zoomTo();
    v.render();
    const ro = new ResizeObserver(() => {
      v.resize();
      v.render();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      v.clear();
      el.replaceChildren();
      viewer.current = null;
    };
  }, [pdb]);

  useEffect(() => {
    const v = viewer.current;
    if (!v) return;
    v.setStyle({}, { cartoon: { color: DIM } });
    for (const d of IGG_DOMAINS) {
      const color = focus && focus !== d.id ? DIM : KEY_COLORS[domainKey(d, mode)];
      v.setStyle(
        { chain: [...IGG_CHAINS[d.chain]], resi: `${d.from}-${d.to}` } as never,
        { cartoon: { color, opacity: focus && focus !== d.id ? 0.55 : 1 } } as never
      );
    }
    v.setStyle(
      { hetflag: true } as never,
      glycans ? { stick: { radius: 0.3, color: GLYCAN } } : {}
    );
    v.render();
  }, [mode, focus, glycans]);

  useEffect(() => {
    const v = viewer.current;
    if (!v) return;
    v.spin(spin ? 'y' : false, 0.4);
  }, [spin]);

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      className="relative h-[22rem] w-full cursor-grab touch-none sm:h-[28rem]"
    />
  );
}
