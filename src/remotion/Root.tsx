import React from "react";
import { Composition } from "remotion";
import { Story, defaultStoryProps } from "./Story";
import { DURATION } from "../story/units";
import { FPS, H, W } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Story"
    component={Story}
    durationInFrames={DURATION}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={defaultStoryProps}
  />
);
