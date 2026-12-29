import { useEffect, useRef } from 'react';

/** Scrolls a list to an item that was just added and puts the cursor in its first field. */
export function useRevealNewItem(count) {
  const listRef = useRef(null);
  const wasAdded = useRef(false);

  useEffect(() => {
    if (!wasAdded.current) return;
    wasAdded.current = false;
    const item = listRef.current?.lastElementChild;
    item?.scrollIntoView({ block: 'nearest' });
    item?.querySelector('input')?.focus({ preventScroll: true });
  }, [count]);

  const markAdded = () => { wasAdded.current = true; };
  return [listRef, markAdded];
}
