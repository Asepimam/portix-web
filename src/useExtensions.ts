import { useEffect, useState } from 'react';
import { storeExtensions, type Extension } from './store';

export function useExtensions() {
  const [list, setList] = useState<Extension[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    storeExtensions().then(setList, () => setFailed(true));
  }, []);
  return { list, failed };
}
