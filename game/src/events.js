// Jump events for THE LONG LIGHT: pick an event, show its choices, apply one.
import { JUMP_EVENTS } from './data.js';
import { applyEffect } from './state.js';

export function pickEvent(rng) {
  return JUMP_EVENTS[Math.floor(rng.next() * JUMP_EVENTS.length)];
}

// Apply the chosen option of the open event.
export function resolveEvent(game, choiceIndex) {
  const event = game.event;
  if (!event) return false;
  const choice = event.choices[choiceIndex];
  if (!choice) return false;
  applyEffect(game, choice.effect);
  game.eventLog.push(`${event.title}: ${choice.label}`);
  game.event = null;
  game.mode = 'map';
  return true;
}

// Roll for a jump event after arriving in a new system.
export function maybeEvent(game, rng) {
  const event = pickEvent(rng);
  game.event = event;
  game.mode = 'event';
  return event;
}
