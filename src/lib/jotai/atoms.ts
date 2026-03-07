import { atom } from "jotai";

export const copilotSidebarOpenAtom = atom(true);
export const activeScreenAtom = atom<string>("");
export const screenContextAtom = atom<Record<string, unknown> | null>(null);
