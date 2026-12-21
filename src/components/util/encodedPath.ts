// a copy of the encoder in the zbiorkom monorepo, packages/types/src/encodedPath.ts: change both
const BASE64URL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const CHACHA_CONSTANTS = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574];
const SESSION_KEY_LENGTH = 32;
const HASH_LENGTH = 8;
const FLAG_HASH = 1;
const FLAG_THEME = 2;
const FLAG_DARK = 4;
const OFF_STEP = 8; // after the session's id, both sent as they are
const OFF_CHECK = 10; // encrypted from here on: zeros only under the session's own key
const OFF_FLAGS = 14;
const OFF_REST = 15;

const rotateLeft = (value: number, bits: number): number => (value << bits) | (value >>> (32 - bits));

const quarterRound = (block: Uint32Array, a: number, b: number, c: number, d: number): void => {
    block[a] += block[b];
    block[d] = rotateLeft(block[d] ^ block[a], 16);
    block[c] += block[d];
    block[b] = rotateLeft(block[b] ^ block[c], 12);
    block[a] += block[b];
    block[d] = rotateLeft(block[d] ^ block[a], 8);
    block[c] += block[d];
    block[b] = rotateLeft(block[b] ^ block[c], 7);
};

// ChaCha20 (RFC 8439) over the bytes in place, the nonce being its first word
const chacha20 = (key: Uint8Array, nonce: number, bytes: Uint8Array): void => {
    const state = new Uint32Array(16);
    state.set(CHACHA_CONSTANTS);
    for (let i = 0; i < 8; i++) {
        state[4 + i] = key[i * 4] | (key[i * 4 + 1] << 8) | (key[i * 4 + 2] << 16) | (key[i * 4 + 3] << 24);
    }
    state[13] = nonce;

    const block = new Uint32Array(16);

    for (let offset = 0; offset < bytes.length; offset += 64) {
        block.set(state);

        for (let round = 0; round < 10; round++) {
            quarterRound(block, 0, 4, 8, 12);
            quarterRound(block, 1, 5, 9, 13);
            quarterRound(block, 2, 6, 10, 14);
            quarterRound(block, 3, 7, 11, 15);
            quarterRound(block, 0, 5, 10, 15);
            quarterRound(block, 1, 6, 11, 12);
            quarterRound(block, 2, 7, 8, 13);
            quarterRound(block, 3, 4, 9, 14);
        }

        for (let i = 0; i < 64 && offset + i < bytes.length; i++) {
            bytes[offset + i] ^= (block[i >> 2] + state[i >> 2]) >>> ((i & 3) * 8);
        }

        state[12]++;
    }
};

// what a city route is asked as behind a session: `session` is the handshake's, `path` what follows the city
// with its query, `hash` the X-Hash of a kept copy
export const encodePath = (session: string, step: number, path: string, hash?: string): string => {
    const queryAt = path.indexOf("?");

    let flags = hash ? FLAG_HASH : 0;
    const query: string[] = [];
    for (const pair of queryAt < 0 ? [] : path.slice(queryAt + 1).split("&")) {
        if (pair === "theme=light") flags |= FLAG_THEME;
        else if (pair === "theme=dark") flags |= FLAG_THEME | FLAG_DARK;
        else query.push(pair);
    }

    const rest = (
        (queryAt < 0 ? path : path.slice(0, queryAt)) + (query.length > 0 ? `?${query.join("&")}` : "")
    ).replace(/[^\x00-\x7f]+/g, encodeURIComponent);

    const restAt = OFF_REST + (hash ? HASH_LENGTH : 0);
    const bytes = new Uint8Array(restAt + rest.length);
    const key = new Uint8Array(SESSION_KEY_LENGTH);

    let held = 0;
    let bits = 0;
    let length = 0;
    for (let i = 0; i < session.length; i++) {
        held = ((held << 6) | BASE64URL.indexOf(session[i])) & 0xffff;
        bits += 6;
        if (bits < 8) continue;

        bits -= 8;
        if (length < OFF_STEP) bytes[length] = held >> bits;
        else key[length - OFF_STEP] = held >> bits;
        length++;
    }

    bytes[OFF_STEP] = step >> 8;
    bytes[OFF_STEP + 1] = step;
    bytes[OFF_FLAGS] = flags;
    for (let i = 0; hash && i < HASH_LENGTH; i++) {
        bytes[OFF_REST + i] = parseInt(hash.slice(i * 2, i * 2 + 2), 16);
    }
    for (let i = 0; i < rest.length; i++) {
        bytes[restAt + i] = rest.charCodeAt(i);
    }

    chacha20(key, step & 0xffff, bytes.subarray(OFF_CHECK));

    let encoded = "";
    for (let i = 0; i < bytes.length; i += 3) {
        const triple = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);

        encoded += BASE64URL[triple >> 18] + BASE64URL[(triple >> 12) & 63];
        if (i + 1 < bytes.length) encoded += BASE64URL[(triple >> 6) & 63];
        if (i + 2 < bytes.length) encoded += BASE64URL[triple & 63];
    }

    return encoded;
};
