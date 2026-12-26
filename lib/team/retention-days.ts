/** In days. `data` is what went through a run and its log; `history` is the run itself. */
export type Retention = { data: number; history: number };
export const DATA_DAYS = [1, 7, 30, 90] as const;
export const HISTORY_DAYS = [30, 90, 365] as const;
