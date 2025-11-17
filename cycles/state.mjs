let state = {};

export const init = (initialState) => {
    state = initialState;
    window.state = state;
};

export const parse = (path) => path.replaceAll(/[\[\]]/g, '.').split('.').filter((step) => step !== '');

const readPart = (parts, state) => parts.length === 0 ? state : parts.length === 1 ? state[parts[0]] : readPart(parts.slice(1), state[parts[0]]);

export const read = (path) => readPart(parse(path ?? ''), state);

export const create = (path, value) => read(path).push(value);

export const update = (path, entries) => {
    const o = readPart(parse(path), state);

    Object.entries(entries).forEach(([k, v]) => o[k] = v);
};

const removeParts = (parts, state) => {
    if (parts.length === 1) {
        if (Array.isArray(state)) {
            state.splice(parts[0], 1);
        } else {
            delete state[parts[0]];
        }
    } else {
        removeParts(parts.slice(1), state[parts[0]]);
    }
};

export const remove = (path) => {
    removeParts(parse(path), state);

    return state;
};

export const createId = (name) => {
    if (!state._ids) state._ids = {};

    const id = (state._ids[name] ?? 0) + 1;

    state._ids[name] = id;

    return id;
};
