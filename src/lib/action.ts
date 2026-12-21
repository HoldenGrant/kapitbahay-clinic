import { InputError } from "./validate";

export type ActionState = {
  error?: string;
  ok?: string;
  secret?: { email: string; password: string };
};

export const FAILED: ActionState = { error: "That could not be saved. Please try again." };

/** Turns input mistakes into form messages; hides everything else from the user. */
export async function run(work: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof InputError) return { error: error.message };
    console.error("Action failed:", error instanceof Error ? error.message : error);
    return FAILED;
  }
}
