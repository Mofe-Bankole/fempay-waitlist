import type { RefObject } from "react";

export type SceneProps = {
  track: RefObject<HTMLDivElement | null>;
  hover: RefObject<boolean>;
};
