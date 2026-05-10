import { Observation } from "./observation";

export function shouldReplan(observation: Observation, replanCount: number) {
  if (replanCount >= 3) {
    return false;
  }

  return observation.shouldReplan;
}
