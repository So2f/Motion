import { useEffect, useReducer, useState, type RefObject } from "react";
import { useInView } from "../use-in-view";
import {
  INITIAL_SIMULATION,
  advance,
  phaseDuration,
  type Simulation,
} from "./simulation";

/** The board once the first event is over. It explains the showcase without any animation. */
const FIRST_OUTCOME = [1, 2, 3, 4].reduce(advance, INITIAL_SIMULATION);

function reduce(state: Simulation, action: "advance" | "show-outcome") {
  return action === "advance" ? advance(state) : FIRST_OUTCOME;
}

/**
 * Plays the simulation with a single timer. It stops while the showcase is out of view, the tab is
 * hidden or the visitor paused it, then picks up at the current phase: nothing accumulates.
 */
export function useSimulation(target: RefObject<HTMLElement | null>) {
  const [simulation, dispatch] = useReducer(reduce, INITIAL_SIMULATION);
  const [paused, setPaused] = useState(false);
  const visible = useInView(target);
  const playing = visible && !paused;

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Nothing moves on its own: show the outcome of the first event, and let the visitor decide.
    setPaused(true);
    dispatch("show-outcome");
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => dispatch("advance"),
      phaseDuration(simulation),
    );
    return () => clearTimeout(timer);
  }, [playing, simulation]);

  return {
    simulation,
    playing,
    paused,
    togglePaused: () => setPaused((value) => !value),
  };
}
