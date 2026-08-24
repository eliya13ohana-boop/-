import { customAlphabet } from "nanoid";

const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";

export const genEventToken = customAlphabet(alphabet, 10);
export const genRsvpToken = customAlphabet(alphabet, 8);
export const genAccessPin = customAlphabet("0123456789", 6);
