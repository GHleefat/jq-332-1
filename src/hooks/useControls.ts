import { useEffect, useCallback, useRef } from 'react';
import { useGameStore } from '@/store/useGameStore';

export function useControls() {
  const { updateInputs, status } = useGameStore();
  const keysRef = useRef<Set<string>>(new Set());
  const mouseRef = useRef({ isDragging: false, startY: 0, startX: 0 });

  const updateInputsFromKeys = useCallback(() => {
    if (status !== 'playing') {
      updateInputs(0, 0);
      return;
    }

    let reel = 0;
    let horizontal = 0;

    if (keysRef.current.has('KeyW') || keysRef.current.has('ArrowUp')) {
      reel = 1;
    }
    if (keysRef.current.has('KeyS') || keysRef.current.has('ArrowDown')) {
      reel = -1;
    }
    if (keysRef.current.has('KeyA') || keysRef.current.has('ArrowLeft')) {
      horizontal = -1;
    }
    if (keysRef.current.has('KeyD') || keysRef.current.has('ArrowRight')) {
      horizontal = 1;
    }

    updateInputs(reel, horizontal);
  }, [updateInputs, status]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      updateInputsFromKeys();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
      updateInputsFromKeys();
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (status !== 'playing') return;
      mouseRef.current.isDragging = true;
      mouseRef.current.startY = e.clientY;
      mouseRef.current.startX = e.clientX;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseRef.current.isDragging || status !== 'playing') return;

      const deltaY = e.clientY - mouseRef.current.startY;
      const deltaX = e.clientX - mouseRef.current.startX;

      let reel = 0;
      let horizontal = 0;

      if (Math.abs(deltaY) > 20) {
        reel = deltaY > 0 ? -1 : 1;
      }
      if (Math.abs(deltaX) > 20) {
        horizontal = deltaX > 0 ? 1 : -1;
      }

      updateInputs(reel, horizontal);
    };

    const handleMouseUp = () => {
      mouseRef.current.isDragging = false;
      updateInputsFromKeys();
    };

    const handleMouseLeave = () => {
      mouseRef.current.isDragging = false;
      updateInputsFromKeys();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [updateInputsFromKeys, updateInputs, status]);

  return { keys: keysRef.current };
}
