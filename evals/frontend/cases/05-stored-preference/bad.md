```tsx
"use client";
import { useEffect, useState } from "react";
export function DensityToggle() {
  const [d, setD] = useState("rahat");
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setD(localStorage.getItem("density") ?? "rahat") }, []);
  return <button onClick={() => setD("siki")}>{d}</button>;
}
```
