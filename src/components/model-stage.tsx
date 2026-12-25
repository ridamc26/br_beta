"use client";

import { useState } from "react";
import type { Bike } from "@/lib/catalogue";
import { BikeStage } from "./bike-image";
import { ColourPicker } from "./line-up";

export function ModelStage({ bike }: { bike: Bike }) {
  const [colour, setColour] = useState(0);
  return (
    <div>
      <div>
        <BikeStage bike={bike} colour={colour} eager sizes="(min-width: 1024px) 60vw, 100vw" />
      </div>
      <div className="mt-6"><ColourPicker bike={bike} value={colour} onChange={setColour} /></div>
    </div>
  );
}
