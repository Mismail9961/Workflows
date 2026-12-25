const KEY = "goal";

/** Remembers what someone typed on the welcome page until their workspace exists. Only in this browser tab. */
export function keepGoal(goal: string) {
  if (goal.trim()) sessionStorage.setItem(KEY, goal.trim().slice(0, 1000));
  else sessionStorage.removeItem(KEY);
}

/** Where to go after onboarding: the AI builder with the goal filled in, or the dashboard. */
export function afterOnboarding(): string {
  const goal = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return goal ? `/create?goal=${encodeURIComponent(goal)}` : "/dashboard";
}
